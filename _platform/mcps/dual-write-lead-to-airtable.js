/**
 * Dual-Write Lead to Airtable
 * 
 * Writes lead data to BOTH:
 * 1. Master Base (Branded+Flow Command Center) - Always
 * 2. Client-Specific Base (Client's CRM) - If exists
 * 
 * This makes lead intake automatic for all clients.
 */

const fs = require('fs').promises;
const path = require('path');
const { existsSync } = require('fs');
const axios = require('axios');
const { getClientRootCandidates } = require('./_lib/client');

// Load converter modules
const mortgageConverters = require('./converters/mortgage');
const baseConverters = require('./converters/base');

// Converter registry
const converters = {
  mortgage: mortgageConverters,
  base: baseConverters
};

function normalizeUtmFields(leadData) {
  if (!leadData || typeof leadData !== 'object') return leadData;

  const normalized = { ...leadData };

  const utmMap = [
    ['utm_source', ['utm_source', 'utmSource', 'UTM Source', 'UTM SOURCE']],
    ['utm_medium', ['utm_medium', 'utmMedium', 'UTM Medium', 'UTM MEDIUM']],
    ['utm_campaign', ['utm_campaign', 'utmCampaign', 'UTM Campaign', 'UTM CAMPAIGN']],
    ['utm_content', ['utm_content', 'utmContent', 'UTM Content', 'UTM CONTENT']],
    ['utm_term', ['utm_term', 'utmTerm', 'UTM Term', 'UTM TERM']],
  ];

  for (const [canonical, candidates] of utmMap) {
    const current = normalized[canonical];
    if (typeof current === 'string' && current.trim()) continue;

    for (const key of candidates) {
      const value = leadData[key];
      if (typeof value === 'string' && value.trim()) {
        normalized[canonical] = value.trim();
        break;
      }
    }
  }

  return normalized;
}

function getClientProfilePathCandidates(PROJECT_ROOT, client_id) {
  const clientRoots = getClientRootCandidates(PROJECT_ROOT);
  const candidates = clientRoots.map((root) => path.join(root, client_id, 'client-profile.json'));

  // Backwards/forwards compatibility for Enzo rename during transition.
  if (client_id === 'enzo-maldini') {
    for (const root of clientRoots) {
      candidates.push(path.join(root, 'enzo-mortgages', 'client-profile.json'));
    }
  } else if (client_id === 'enzo-mortgages') {
    for (const root of clientRoots) {
      candidates.push(path.join(root, 'enzo-maldini', 'client-profile.json'));
    }
  }

  return [...new Set(candidates)];
}

module.exports = {
  description: 'Dual-write lead to master base and client-specific base',
  
  params: {
    client_id: {
      type: 'string',
      required: true,
      description: 'Client ID (e.g., "enzo-mortgages")'
    },
    lead_data: {
      type: 'object',
      required: true,
      description: 'Lead data object with all fields'
    },
    master_base_id: {
      type: 'string',
      required: false,
      description: 'Master base ID (defaults to AIRTABLE_MASTER_BASE_ID env var)'
    },
    master_table_name: {
      type: 'string',
      required: false,
      description: 'Master table name (defaults to "Leads")'
    }
  },

	  async execute(params, context) {
	    const { PROJECT_ROOT } = context || {};
	    const creds = (context && context.creds) || {};
	    const {
	      client_id,
	      lead_data,
	      master_base_id,
	      master_table_name = 'Leads'
	    } = params;

    // Validate required params
    if (!client_id) {
      throw new Error('client_id is required');
    }
	    if (!lead_data || typeof lead_data !== 'object') {
	      throw new Error('lead_data is required and must be an object');
	    }

	    // Normalize UTM keys across sources (routes, n8n, older clients) so both master/client mapping works.
	    // Canonical keys are snake_case: utm_source, utm_medium, utm_campaign, utm_content, utm_term.
	    const leadData = normalizeUtmFields(lead_data);

	    // Get Airtable API key (shared across all bases)
	    const airtableApiKey = creds.AIRTABLE_API_KEY || process.env.AIRTABLE_API_KEY;
	    if (!airtableApiKey) {
	      throw new Error('AIRTABLE_API_KEY not set in environment');
	    }

    // Get master base ID
    const masterBaseId = master_base_id || process.env.AIRTABLE_MASTER_BASE_ID;
    if (!masterBaseId) {
      throw new Error('Master base ID required (set AIRTABLE_MASTER_BASE_ID or pass master_base_id param)');
    }

	    // Load client profile once; store in object so it's always in scope for conversions/field mappings
	    // PROJECT_ROOT must be repo root (directory containing foundation/clients and legacy fallback client roots).
	    // If PROJECT_ROOT is wrong (e.g. "data" on Render), this path won't exist and client write is skipped unless ENZO_AIRTABLE_BASE_ID is set.
	    const profileCandidates = getClientProfilePathCandidates(PROJECT_ROOT, client_id);
	    const clientProfilePath = profileCandidates.find((p) => existsSync(p)) || profileCandidates[0];
	    const profile = { data: null };
	    let clientBaseId = null;
	    let clientTableName = 'Leads';

	    // Diagnostic: log path and PROJECT_ROOT so Render/local debugging is clear
	    console.log(`📁 Client profile path: ${clientProfilePath} (PROJECT_ROOT: ${PROJECT_ROOT})`);
	    const profileFileExists = existsSync(clientProfilePath);
	    console.log(`📁 Client profile file exists: ${profileFileExists}`);

    if (profileFileExists) {
      try {
        const raw = await fs.readFile(clientProfilePath, 'utf8');
        profile.data = JSON.parse(raw);
        clientBaseId = profile.data?.client_specific_ids?.airtable_base_id || null;
        clientTableName = profile.data?.client_specific_ids?.airtable_table_name || 'Leads';
        console.log(`📋 Client profile loaded: ${client_id} → base ${clientBaseId || 'none'}, table ${clientTableName}`);
      } catch (error) {
        console.warn(`⚠️  Could not read client profile for ${client_id}:`, error.message);
      }
	    }

	    // Fallback: env override when profile not found OR profile has no base ID (e.g. Render deploy, or missing config)
	    const isEnzo = client_id === 'enzo-mortgages' || client_id === 'enzo-maldini';
	    const enzoEnvBaseId = process.env.ENZO_MALDINI_AIRTABLE_BASE_ID || process.env.ENZO_AIRTABLE_BASE_ID;
	    const enzoEnvTableName =
	      process.env.ENZO_MALDINI_AIRTABLE_TABLE_NAME || process.env.ENZO_AIRTABLE_TABLE_NAME;

	    if (!clientBaseId && isEnzo && enzoEnvBaseId) {
	      clientBaseId = enzoEnvBaseId;
	      clientTableName = enzoEnvTableName || profile.data?.client_specific_ids?.airtable_table_name || 'Leads';
	      console.log(
	        `📋 Using Enzo Airtable base from env: ${clientBaseId} (client_id: ${client_id}; profile file existed: ${profileFileExists})`
	      );
	    }

	    if (!profileFileExists && !clientBaseId) {
	      const hint = isEnzo
	        ? ' (set ENZO_MALDINI_AIRTABLE_BASE_ID or ENZO_AIRTABLE_BASE_ID for Enzo)'
	        : '';
	      console.warn(`⚠️  No client profile at ${clientProfilePath}; client write will be skipped.${hint}`);
	    }

    // Prepare master base fields - ONLY include fields that exist in master base
    // Based on Airtable schema: 24 fields total
    // Master base has basic lead info + some qualification fields, but NOT client-specific details
    const masterBaseFields = [
      // Primary contact fields (exact names from Master Base Leads – run check-master-base-fields.js)
      'First Name', // PRIMARY FIELD
      'Last Name',
      'Email',
      'Phone',
      'Address',
      'City',
      'Zip', // sent as "Zip Code" to master – see masterFieldRenames
      // Master has no "Down Payment"
      // Core identifiers
      'Client ID',
      // Attribution
      'Source',
      'State',
      'Status',
      // UTM tracking (MASTER BASE uses ALL CAPS field names)
      'UTM SOURCE',
      'UTM MEDIUM',
      'UTM CAMPAIGN',
      'UTM CONTENT',
      'UTM TERM',
      // Audit/troubleshooting (safe text fields)
      'User Agent',
      'IP Address',
      'Best Time to Contact',
      'Employment Status',
      'Loan Purpose',
      'Timeframe',
      // Qualification (master base has these)
      'Qualification Score',
      'Timeline',
      'Urgency'
      // NOTE: Needs CRM Processing set in init (clientBaseId ? true : false), not from lead_data.
      // NOTE: Master does NOT have Down Payment, etc. (see exclusion list).
      // - Down Payment Band, Credit Score, Credit Band, Income Band, Income
      // - Loan Amount, Price/Loan Range, Lead Type, Loan Type (client-specific)
      // - Property Type, Property Value, Purchase Price, Home Value, Loan Balance
      // - Current Rate, Refinance Goal
      // These exist only in client-specific bases.
    ];
    
    // Valid Source options for master base (must match Airtable select field exactly).
    // Verified via Airtable meta API (2026-01-30): Source options are ONLY:
    // - Paid Ads
    // - Contact Form
    // - Website
    const validMasterSourceOptions = ['Paid Ads', 'Contact Form', 'Website'];
    // Valid Status options for master base (must match Airtable select field exactly).
    // Verified via Airtable meta API (2026-01-30): Status options are:
    // - New, Contacted, Qualified, In Progress, Closed, Lost
    const validMasterStatusOptions = ['New', 'Contacted', 'Qualified', 'In Progress', 'Closed', 'Lost'];
    
    // Explicitly exclude mortgage-specific fields that don't exist in master base
    const masterBaseExcludedFields = [
      'Credit Band', 'Credit Score',
      'Loan Amount', 'Price/Loan Range',
      'Income Band', 'Income',
      'Down Payment Band', 'Down Payment', // Master has no Down Payment
      'Qualification Reasons', // Master has Qualification Score but not Reasons
      'Lead Type', 'Loan Type', // Client-specific
      'Property Type', 'Property Value', 'Purchase Price', 'Home Value', 'Loan Balance',
      'Current Rate', 'Refinance Goal'
      // NOTE: Qualification Score, Timeline, Urgency ARE in master base - keep them
    ];

	    // Master base uses different field names than lead_data; map our keys → Airtable keys
	    // Zip → Zip Code (number only)
	    const masterFieldRenames = {
	      'Zip': 'Zip Code'
	    };
    
    // Map incoming lead_data field names to master base expected names
    // Route sends camelCase/lowercase; we need Timeline, Source, UTM*, Created Date, etc. on master
    // Master Website Directive L.3/L.4/L.5: projectType, budget, timeline for qualification
    const leadDataToMasterFieldMap = {
      'utm_source': 'UTM SOURCE',
      'utm_medium': 'UTM MEDIUM',
      'utm_campaign': 'UTM CAMPAIGN',
      'utm_content': 'UTM CONTENT',
      'utm_term': 'UTM TERM',
      'user_agent': 'User Agent',
      'ip': 'IP Address',
      'bestTimeToContact': 'Best Time to Contact',
      'employmentStatus': 'Employment Status',
      'loanPurpose': 'Loan Purpose',
      'timeframe': 'Timeframe',
      'propertyAddress': 'Address',
      'firstName': 'First Name',
      'lastName': 'Last Name',
      'email': 'Email',
      'phone': 'Phone',
      'city': 'City',
      'state': 'State',
      'zip': 'Zip',
      'address': 'Address',
      'source': 'Source',
      'timeline': 'Timeline',
      'projectType': 'Project Type',
      'budget': 'Budget'
    };
    
	    // Normalize lead_data: map incoming field names to expected names
	    const normalizedLeadData = { ...leadData };
	    for (const [incomingField, masterField] of Object.entries(leadDataToMasterFieldMap)) {
	      if (leadData[incomingField] !== undefined) {
	        normalizedLeadData[masterField] = leadData[incomingField];
	        // Keep original too in case it's needed elsewhere
	      }
	    }

	    // Split "name" into First Name / Last Name when company/contact forms send single name field
	    if (
	      (normalizedLeadData['First Name'] === undefined || normalizedLeadData['First Name'] === '') &&
	      normalizedLeadData.name && typeof normalizedLeadData.name === 'string'
	    ) {
	      const parts = normalizedLeadData.name.trim().split(/\s+/);
	      normalizedLeadData['First Name'] = parts[0] || '';
	      normalizedLeadData['Last Name'] = parts.slice(1).join(' ') || '';
	    }

    // Initialize masterFields with required + defaults (do not hardcode Status; master base may not have "New Lead" as an option)
    const masterFields = {
      'Client ID': client_id,
      'Needs CRM Processing': clientBaseId ? true : false,
      'Source': 'Website'
    };

    // Preserve lead submission time for audit/reporting without trying to override Airtable's
    // built-in createdTime fields (which are read-only). If the Master base has a date field
    // like "Submitted At", it will be populated; otherwise the master-write retry logic will
    // drop the unknown field and still create the record.
	    const submittedAtIso =
	      typeof leadData.timestamp === 'string' && leadData.timestamp.trim()
	        ? leadData.timestamp.trim()
	        : new Date().toISOString();
	    masterFields['Submitted At'] = submittedAtIso;

    // Always preserve full payload for debugging/attribution.
    // Master base has "Raw Data" (multilineText) per schema.
    try {
      const raw = JSON.stringify(lead_data);
      // Be defensive about Airtable field size limits; keep a large but bounded payload.
      masterFields['Raw Data'] = raw.length > 90000 ? raw.slice(0, 90000) : raw;
    } catch {
      // ignore stringify errors
    }

    // Only add fields that are in masterBaseFields AND not in exclusion list
    for (const field of masterBaseFields) {
      // Skip if field is in exclusion list (double-check)
      if (masterBaseExcludedFields.includes(field)) {
        console.warn(`⚠️  Skipping excluded field "${field}" from master base`);
        continue;
      }

      // Only process if field exists in normalizedLeadData
      if (normalizedLeadData[field] !== undefined && normalizedLeadData[field] !== null && normalizedLeadData[field] !== '') {
        let value = normalizedLeadData[field];

        // Validate Source field - map invalid values to valid ones for master base
        if (field === 'Source' && !validMasterSourceOptions.includes(value)) {
          console.warn(`⚠️  Invalid master Source value "${value}", mapping to "Website"`);
          value = 'Website'; // Default fallback
        }

        // Only send Status if it's an allowed option (master base may not have "New Lead" or API can't create new options)
        if (field === 'Status') {
          const statusVal = String(value).trim();
          if (!validMasterStatusOptions.includes(statusVal)) {
            console.warn(`⚠️  Master base Status "${statusVal}" not in allowed options; omitting Status to avoid INVALID_MULTIPLE_CHOICE_OPTIONS`);
            continue;
          }
        }

        // Master "Zip Code" is number only; strip commas and any non-digits, take first 5 digits
        if (field === 'Zip') {
          const str = String(value).replace(/[\s,]/g, '').replace(/\D/g, '');
          const digits = str.slice(0, 5);
          if (digits.length >= 5) {
            value = parseInt(digits, 10);
          } else {
            continue; // Skip if not a valid 5-digit zip
          }
        }

        const airtableKey = masterFieldRenames[field] || field;
        masterFields[airtableKey] = value;
      }
    }
    
    // Final safety check: aggressively remove any excluded fields that might have slipped through
    masterBaseExcludedFields.forEach(field => {
      if (masterFields[field]) {
        delete masterFields[field];
        console.warn(`⚠️  REMOVED "${field}" from master base fields (should not have been added!)`);
      }
    });
    
    // Log what we're about to send to master base (for debugging)
	    const fieldsToSend = Object.keys(masterFields);
	    const excludedInData = masterBaseExcludedFields.filter(f => leadData[f] !== undefined);
	    if (excludedInData.length > 0) {
	      console.log(`📋 Excluded fields found in lead_data (not sent to master): ${excludedInData.join(', ')}`);
	    }
	    console.log(`📋 Master base fields to send: ${fieldsToSend.join(', ')}`);

    // Debug: Log what we're about to write
    console.log('📝 Dual-write automation called:', {
      client_id,
      masterBaseId,
      clientBaseId,
      masterFieldsCount: Object.keys(masterFields).length,
      sampleFields: {
        Name: masterFields.Name,
        Email: masterFields.Email,
        Status: masterFields.Status,
      }
    });

	    // Prepare client base fields (normalized, no client_id)
	    // Filter out fields that don't exist in client base or need mapping
	    let clientFields = { ...leadData };
    
    // ===== CONFIG-DRIVEN CONVERSIONS (NEW) =====
    // Get converter configuration from client profile (profile.data is always defined)
    const converterType = profile.data?.lead_processing?.conversions?.type;
    const conversionFields = profile.data?.lead_processing?.conversions?.fields || [];
    
    if (converterType && conversionFields.length > 0) {
      console.log(`📊 Using config-driven converter type: ${converterType}`);
      console.log(`📊 Conversion fields configured: ${conversionFields.length}`);
      
      // Get the appropriate converter module
      const converterModule = converters[converterType];
      
      if (converterModule) {
        // Apply each configured conversion
        for (const conversion of conversionFields) {
          const { field, convert, output } = conversion;
          
          // CRITICAL FIX: Check for field in both camelCase (from route) and Title Case (from config)
          // Conversions run BEFORE field mapping, so field names are still camelCase
          let sourceValue = clientFields[field]; // Try exact match first (Title Case)
          let sourceField = field;
          
          // If not found, try camelCase version (common from routes)
          if (sourceValue === undefined) {
            // Convert Title Case to camelCase: "Phone" → "phone", "First Name" → "firstName"
            const camelCaseField = field.charAt(0).toLowerCase() + field.slice(1).replace(/\s+(.)/g, (_, c) => c.toUpperCase());
            if (clientFields[camelCaseField] !== undefined) {
              sourceValue = clientFields[camelCaseField];
              sourceField = camelCaseField;
              console.log(`📊 [Config] Found field as camelCase: "${field}" → "${camelCaseField}"`);
            }
          }
          
          // Check if field exists in lead data (either format)
          if (sourceValue !== undefined) {
            // Get the converter function
            const converterFunc = converterModule[convert];
            
            if (converterFunc) {
              try {
                // Apply conversion
                const convertedValue = converterFunc(sourceValue);
                
                if (convertedValue !== null && convertedValue !== undefined) {
                  clientFields[output] = convertedValue;
                  console.log(`📊 [Config] Converted ${sourceField}: ${sourceValue} → ${output}: ${convertedValue}`);
                  
                  // Remove original field if output field is different
                  if (sourceField !== output) {
                    delete clientFields[sourceField];
                  }
                }
              } catch (error) {
                console.error(`❌ Error converting ${sourceField} with ${convert}:`, error.message);
              }
            } else {
              console.warn(`⚠️ Converter function "${convert}" not found in ${converterType} module`);
            }
          } else {
            console.log(`📊 [Config] Field "${field}" not found in lead_data (tried both Title Case and camelCase)`);
          }
        }
      } else {
        console.warn(`⚠️ Converter type "${converterType}" not found. Falling back to hardcoded conversions.`);
      }
    } else {
      console.log(`📊 No converter config found. Using hardcoded conversions (backward compatibility).`);
    }
    
    // ===== HARDCODED CONVERSIONS (LEGACY - BACKWARD COMPATIBILITY) =====
    // These will run if no config-driven conversions were applied
    // Convert exact values to bands/ranges for Enzo base
    // Enzo base uses bands/ranges, not exact values
    
    // 1. Convert "Loan Amount" to "Price/Loan Range"
    if (clientFields['Loan Amount'] && !clientFields['Price/Loan Range']) {
      const loanAmount = clientFields['Loan Amount'];
      if (typeof loanAmount === 'number' || (typeof loanAmount === 'string' && !isNaN(parseFloat(loanAmount)))) {
        const amount = typeof loanAmount === 'string' ? parseFloat(loanAmount) : loanAmount;
        // Convert to range format
        let range = '';
        if (amount < 100000) range = '< $100k';
        else if (amount < 200000) range = '$100k - $200k';
        else if (amount < 300000) range = '$200k - $300k';
        else if (amount < 400000) range = '$300k - $400k';
        else if (amount < 500000) range = '$400k - $500k';
        else if (amount < 750000) range = '$500k - $750k';
        else if (amount < 1000000) range = '$750k - $1M';
        else if (amount < 1500000) range = '$1M - $1.5M';
        else range = '$1.5M+';
        
        clientFields['Price/Loan Range'] = range;
        console.log(`📊 Converted Loan Amount ${amount} to Price/Loan Range: ${range}`);
      }
      delete clientFields['Loan Amount'];
    } else if (clientFields['Loan Amount'] && clientFields['Price/Loan Range']) {
      delete clientFields['Loan Amount'];
    }
    
    // 2. Convert "Credit Score" to "Credit Band"
    if (clientFields['Credit Score'] && !clientFields['Credit Band']) {
      const creditScore = clientFields['Credit Score'];
      if (typeof creditScore === 'number' || (typeof creditScore === 'string' && !isNaN(parseFloat(creditScore)))) {
        const score = typeof creditScore === 'string' ? parseFloat(creditScore) : creditScore;
        // Convert to band format
        let band = '';
        if (score < 580) band = '< 580';
        else if (score < 620) band = '580 - 619';
        else if (score < 660) band = '620 - 659';
        else if (score < 700) band = '660 - 699';
        else if (score < 740) band = '700 - 739';
        else if (score < 800) band = '740 - 799';
        else band = '800+';
        
        clientFields['Credit Band'] = band;
        console.log(`📊 Converted Credit Score ${score} to Credit Band: ${band}`);
      }
      delete clientFields['Credit Score'];
    } else if (clientFields['Credit Score'] && clientFields['Credit Band']) {
      delete clientFields['Credit Score'];
    }
    
    // 3. Convert "Income" to "Income Band" (if needed)
    if (clientFields['Income'] && !clientFields['Income Band']) {
      const income = clientFields['Income'];
      if (typeof income === 'number' || (typeof income === 'string' && !isNaN(parseFloat(income)))) {
        const amount = typeof income === 'string' ? parseFloat(income) : income;
        let band = '';
        if (amount < 50000) band = '< $50k';
        else if (amount < 75000) band = '$50k - $75k';
        else if (amount < 100000) band = '$75k - $100k';
        else if (amount < 150000) band = '$100k - $150k';
        else if (amount < 200000) band = '$150k - $200k';
        else if (amount < 300000) band = '$200k - $300k';
        else band = '$300k+';
        
        clientFields['Income Band'] = band;
        console.log(`📊 Converted Income ${amount} to Income Band: ${band}`);
      }
      delete clientFields['Income'];
    } else if (clientFields['Income'] && clientFields['Income Band']) {
      delete clientFields['Income'];
    }
    
    // 4. Down Payment: keep currency amount; do not convert to % bands (Enzo base expects currency)
    // If a band sneaks in, drop it to avoid INVALID_MULTIPLE_CHOICE_OPTIONS errors
    if (clientFields['Down Payment Band'] !== undefined) {
      delete clientFields['Down Payment Band'];
      console.log('🗑️  Removed Down Payment Band (percent) to keep currency amount only');
    }
    
    // Remove ONLY truly master-base-only fields that don't exist in ANY client bases
    // Client bases (including Enzo) SHOULD get UTM fields, Address, etc.
    const masterBaseOnlyFields = [
      'Client ID',
      'Needs CRM Processing'
      // NOTE: Removed UTM fields from this list - client bases need them!
      // NOTE: Removed Qualification Score/Reasons - some client bases may want them
    ];
    
    masterBaseOnlyFields.forEach(field => {
      if (clientFields[field] !== undefined) {
        delete clientFields[field];
        console.log(`🗑️  Removed master-base-only field "${field}" from client base write`);
      }
    });
    
    // Map field values to client base format (client-specific mappings)
    // Route sends camelCase (timeline, source); normalize so transformation runs
    const timelineRaw = clientFields['Timeline'] ?? clientFields['timeline'];
    if (timelineRaw !== undefined && timelineRaw !== null && timelineRaw !== '') {
      const EN_DASH = '\u2013'; // Unicode en dash (U+2013)
      const timeline = String(timelineRaw).trim();
      const timelineMap = {
        // Lowercase variations → Enzo base format
        'asap': `0${EN_DASH}30 days`,
        'as soon as possible': `0${EN_DASH}30 days`,
        'immediate': `0${EN_DASH}30 days`,
        'immediately': `0${EN_DASH}30 days`,
        '0-30 days': `0${EN_DASH}30 days`, // Map hyphen to en dash
        [`0${EN_DASH}30 days`]: `0${EN_DASH}30 days`, // Already correct
        '1-3months': '31-60 days',
        '1-3 months': '31-60 days',
        '31-60 days': '31-60 days',
        '3-6months': '61-90 days',
        '3-6 months': '61-90 days',
        '61-90 days': '61-90 days',
        '6plus': '90+days',
        '6+ months': '90+days',
        '6+months': '90+days',
        '6 months+': '90+days',
        '90+ days': '90+days',
        '90+days': '90+days',
        'exploring': 'exploring',
        'just exploring': 'Just researching',
        'researching': 'Just researching',
        'just researching': 'Just researching',
        // Uppercase variations
        'ASAP': `0${EN_DASH}30 days`,
        'IMMEDIATE': `0${EN_DASH}30 days`,
        'IMMEDIATELY': `0${EN_DASH}30 days`,
        'EXPLORING': 'exploring',
        'RESEARCHING': 'Just researching',
        // Exact matches (if already in correct format)
        'Just researching': 'Just researching'
      };
      
      const validTimelineOptions = [`0${EN_DASH}30 days`, '31-60 days', '61-90 days', '90+days', 'Just researching', 'exploring'];
      const mappedTimeline = timelineMap[timeline.toLowerCase()] || timelineMap[timeline] || timeline;
      
      // Ensure en dash is used (not hyphen) for "0–30 days"
      const finalTimeline = mappedTimeline.replace(/0-30 days/, `0${EN_DASH}30 days`);
      
      if (finalTimeline !== timeline) {
        console.log(`📊 Mapped Timeline "${timeline}" → "${finalTimeline}" for Enzo base`);
        clientFields['timeline'] = finalTimeline;
        if (clientFields['Timeline'] !== undefined) clientFields['Timeline'] = finalTimeline;
      } else if (!validTimelineOptions.includes(finalTimeline)) {
        console.warn(`⚠️  Timeline value "${timeline}" not valid in Enzo base - removing from client write`);
        delete clientFields['timeline'];
        delete clientFields['Timeline'];
      }
    }
    
    // Map Source field to valid Enzo base options (route sends camelCase "source")
    // Enzo base Source options: Paid Ads, Organic Search, Landing Page, Contact Form, Apply Now, 
    // Referral, Social, Other, Unknown, Calculator Refinance, Website
    const sourceRaw = clientFields['Source'] ?? clientFields['source'];
    if (sourceRaw !== undefined && sourceRaw !== null && sourceRaw !== '') {
      const source = String(sourceRaw).trim();
      const enzoSourceMap = {
        // Map internal sources to Enzo base options
        'Home Valuation Tool': 'Website',
        'API Test': 'Website',
        'Direct': 'Website',
        'Lead Magnet': 'Website',
        'valuation_form': 'Website',
        // Keep valid options as-is
        'Website': 'Website',
        'Landing Page': 'Landing Page',
        'Paid Ads': 'Paid Ads',
        'Organic Search': 'Organic Search',
        'Contact Form': 'Contact Form',
        'Apply Now': 'Apply Now',
        'Referral': 'Referral',
        'Social': 'Social ',  // Note: Enzo base has trailing space
        'Social ': 'Social ',
        'Other': 'Other',
        'Unknown': 'Unknown',
        'Calculator Refinance': 'Calculator Refinance'
      };
      
      const mappedSource = enzoSourceMap[source] || 'Website'; // Default to Website
      if (mappedSource !== source) {
        console.log(`📊 Mapped Source "${source}" → "${mappedSource}" for Enzo base`);
      }
      clientFields['source'] = mappedSource;
      if (clientFields['Source'] !== undefined) clientFields['Source'] = mappedSource;
    }
    
    // ===== APPLY FIELD MAPPINGS (CONFIG-DRIVEN) =====
    // Map frontend field names (camelCase) to Airtable column names (Title Case)
    const fieldMappings = profile.data?.lead_processing?.field_mappings || {};
    const defaults = profile.data?.lead_processing?.defaults || {};
    // Optional: only allow single-select values that exist in the client base (avoids INVALID_MULTIPLE_CHOICE_OPTIONS)
    const validSelectOptions = profile.data?.lead_processing?.valid_select_options || {};
    const keepFieldsForClientWrite = new Set(profile.data?.lead_processing?.keep_fields_for_client_write || []);

    // Build an allowlist of Airtable field names we intend to send to the client base.
    // This prevents the client write from failing after N retries due to many unknown camelCase keys
    // (common with rich form payloads like ApplyForm).
    const conversionOutputFields = new Set();
    for (const rule of conversionFields) {
      const out = rule && typeof rule === 'object' ? rule.output : undefined;
      if (typeof out === 'string' && out.trim()) conversionOutputFields.add(out.trim());
    }

    const allowedClientFieldNames = new Set([
      ...Object.values(fieldMappings),
      ...Object.keys(defaults),
      ...Object.keys(validSelectOptions),
      ...Array.from(conversionOutputFields),
      ...Array.from(keepFieldsForClientWrite),
    ]);
    
    if (Object.keys(fieldMappings).length > 0) {
      console.log(`📊 Applying ${Object.keys(fieldMappings).length} field mappings from config`);
      
      // Create new object with mapped field names
      const mappedClientFields = {};
      
      // Apply field mappings
      // CRITICAL FIX: Handle multiple source fields mapping to same target (e.g., address + propertyAddress → Address)
      // Use first non-empty value found, prioritize by order in config
      for (const [sourceField, targetField] of Object.entries(fieldMappings)) {
        const sourceValue = clientFields[sourceField];
        
        // Check if source field has a value (not undefined, not null, not empty string)
        if (sourceValue !== undefined && sourceValue !== null && sourceValue !== '') {
          // Only map if target field doesn't already have a value (preserve first non-empty value)
          if (mappedClientFields[targetField] === undefined) {
            mappedClientFields[targetField] = sourceValue;
            console.log(`📊 [Field Map] ${sourceField} → "${targetField}": ${sourceValue}`);
          } else {
            console.log(`📊 [Field Map] ${sourceField} → "${targetField}": SKIPPED (already has value: ${mappedClientFields[targetField]})`);
          }
        }
      }
      
      // Also include any fields that are already in the correct Airtable format AND are allowlisted
      // (e.g., converted fields like "Income Band", "Credit Band", etc.).
      for (const [key, value] of Object.entries(clientFields)) {
        // If this key is not in the source list of mappings and is an allowed Airtable field name, keep it.
        if (!Object.keys(fieldMappings).includes(key) && allowedClientFieldNames.has(key)) {
          mappedClientFields[key] = value;
        }
      }
      
      // Apply defaults
      for (const [field, defaultValue] of Object.entries(defaults)) {
        if (mappedClientFields[field] === undefined) {
          mappedClientFields[field] = defaultValue;
          console.log(`📊 [Default] "${field}": ${defaultValue}`);
        }
      }
      
      // Replace clientFields with mapped version
      clientFields = mappedClientFields;
    } else {
      console.log(`📊 No field mappings found in config. Using raw field names.`);
      
      // Apply defaults even if no mappings
      for (const [field, defaultValue] of Object.entries(defaults)) {
        if (clientFields[field] === undefined) {
          clientFields[field] = defaultValue;
          console.log(`📊 [Default] "${field}": ${defaultValue}`);
        }
      }
    }
    
    // ===== APPLY OPTIONAL VALUE MAPPINGS (CONFIG-DRIVEN) =====
    // Allows translating incoming values to match Airtable single-select options.
    // Example: "Cash-Out Refinance" -> "Cash Out Refi" for Enzo Lead Type.
    const valueMappings = profile.data?.lead_processing?.value_mappings || {};
    for (const [fieldName, mapping] of Object.entries(valueMappings)) {
      if (!mapping || typeof mapping !== 'object') continue;
      const currentValue = clientFields[fieldName];
      if (currentValue === undefined || currentValue === null || currentValue === '') continue;
      const mapped = mapping[String(currentValue)];
      if (mapped !== undefined && mapped !== null && mapped !== '') {
        clientFields[fieldName] = mapped;
        console.log(`📊 [Value Map] "${fieldName}": "${currentValue}" → "${mapped}"`);
      }
    }

    // ===== VALIDATE SINGLE-SELECT OPTIONS (AVOID INVALID_MULTIPLE_CHOICE_OPTIONS) =====
    // If valid_select_options is set, only send values that exist in the client base; otherwise omit the field
    for (const [fieldName, allowedValues] of Object.entries(validSelectOptions)) {
      if (!Array.isArray(allowedValues) || allowedValues.length === 0) continue;
      const value = clientFields[fieldName];
      if (value !== undefined && value !== null && value !== '') {
        const normalized = String(value).trim();
        const allowed = allowedValues.map(v => String(v).trim());
        if (!allowed.includes(normalized)) {
          delete clientFields[fieldName];
          console.log(`📊 [Valid Select] Removed "${fieldName}": "${normalized}" (not in allowed options; add to Airtable base or to valid_select_options in client-profile.json)`);
        }
      }
    }

    // ===== FINAL SAFETY: NEVER LET MASTER-ONLY FIELDS BREAK CLIENT WRITE =====
    // Some defaults (from client-profile.json) can re-introduce these after we stripped them earlier.
    // If the client base doesn't have these columns, Airtable will reject the entire write.
    // Master base already receives these values; client base does not need them to function.
    ['Client ID', 'Needs CRM Processing'].forEach((field) => {
      if (clientFields[field] !== undefined) {
        if (keepFieldsForClientWrite.has(field)) return;
        delete clientFields[field];
        console.log(`🗑️  Final safety removal from client base write: "${field}"`);
      }
    });

    // ===== PRUNE UNKNOWN/UNMAPPED FIELDS =====
    // At this point, clientFields may still contain camelCase keys (e.g. loanAmount, utm_medium)
    // that do not exist in Airtable. Rather than relying on multi-retry deletion (which can hit
    // MAX_CLIENT_WRITE_ATTEMPTS and result in *no* client record), proactively drop anything not
    // in our allowlist of intended Airtable field names.
    if (allowedClientFieldNames.size > 0) {
      const pruned = [];
      for (const key of Object.keys(clientFields)) {
        if (!allowedClientFieldNames.has(key)) {
          pruned.push(key);
          delete clientFields[key];
        }
      }
      if (pruned.length > 0) {
        console.log(`🧹 Pruned ${pruned.length} non-schema field(s) from client write: ${pruned.join(', ')}`);
      }
    }
    
    // Debug: Log what fields will be sent to client base
    console.log('📋 Client base fields to send:', Object.keys(clientFields).join(', '));
    console.log('📋 Client base fields count:', Object.keys(clientFields).length);

    const results = {
      master_write: null,
      client_write: null,
      client_base_id: clientBaseId,
      client_profile_found: existsSync(clientProfilePath)
    };

    // Write 1: Master Base (ALWAYS)
    try {
      // Pre-POST safety: Master uses "Zip Code" (number) only. Never send "Zip".
      if (masterFields['Zip'] !== undefined) {
        const zv = masterFields['Zip'];
        if (masterFields['Zip Code'] === undefined) {
          const digits = String(zv).replace(/\D/g, '').slice(0, 5);
          if (digits.length >= 5) masterFields['Zip Code'] = parseInt(digits, 10);
        }
        delete masterFields['Zip'];
      }

      const airtableUrl = `https://api.airtable.com/v0/${masterBaseId}/${encodeURIComponent(master_table_name)}`;
      const payload = { fields: masterFields };
      
      console.log('📤 Writing to Airtable master base:', {
        url: airtableUrl,
        baseId: masterBaseId,
        table: master_table_name,
        fieldsCount: Object.keys(masterFields).length,
        apiKeyPresent: !!airtableApiKey,
      sampleFields: {
        Email: masterFields.Email,
        'Client ID': masterFields['Client ID'],
        Status: masterFields.Status,
      }
      });

      // Master write retry: avoid dropping the entire lead just because a select option
      // (commonly UTM SOURCE/MEDIUM/etc.) cannot be created in Airtable.
      const masterHeaders = {
        'Authorization': `Bearer ${airtableApiKey}`,
        'Content-Type': 'application/json'
      };
      const masterFieldsForWrite = { ...masterFields };
      const removedMasterFields = [];
      const MAX_MASTER_WRITE_ATTEMPTS = 4;
      let masterResponse = null;

      for (let attempt = 1; attempt <= MAX_MASTER_WRITE_ATTEMPTS; attempt++) {
        try {
          masterResponse = await axios.post(airtableUrl, { fields: masterFieldsForWrite }, { headers: masterHeaders });
          break;
        } catch (err) {
          const errData = err?.response?.data;
          const errType = errData?.error?.type;
          const errMessage = errData?.error?.message || err.message;

          // Unknown field name: remove it and retry.
          if (errType === 'UNKNOWN_FIELD_NAME') {
            const match = String(errMessage).match(/Unknown field name:\s*\"([^\"]+)\"/);
            const badField = match?.[1];
            if (badField && masterFieldsForWrite[badField] !== undefined) {
              delete masterFieldsForWrite[badField];
              removedMasterFields.push(badField);
              console.warn(`⚠️  [Master write retry] Removed unknown field "${badField}" and retrying (${attempt}/${MAX_MASTER_WRITE_ATTEMPTS})`);
              continue;
            }
          }

          // Invalid select option: Airtable blocks record create. Drop the field and retry.
          if (errType === 'INVALID_MULTIPLE_CHOICE_OPTIONS') {
            const match = String(errMessage).match(/field\s*\"([^\"]+)\"/i);
            const badField = match?.[1];
            if (badField && masterFieldsForWrite[badField] !== undefined) {
              delete masterFieldsForWrite[badField];
              removedMasterFields.push(badField);
              console.warn(`⚠️  [Master write retry] Removed invalid select field "${badField}" and retrying (${attempt}/${MAX_MASTER_WRITE_ATTEMPTS})`);
              continue;
            }
          }

          throw err;
        }
      }

      if (!masterResponse) {
        throw new Error('Master write failed after retries');
      }

      console.log('📥 Airtable response:', {
        status: masterResponse.status,
        statusText: masterResponse.statusText,
        responsePreview: JSON.stringify(masterResponse.data).substring(0, 200)
      });

      const masterData = masterResponse.data;

      // Already parsed above
      console.log('✅ Master base write SUCCESS:', {
        record_id: masterData.id,
        base_id: masterBaseId,
        table: master_table_name
      });
      results.master_write = {
        success: true,
        record_id: masterData.id,
        base_id: masterBaseId,
        table: master_table_name
      };
      if (removedMasterFields.length > 0) {
        results.master_write_removed_fields = removedMasterFields;
      }
    } catch (error) {
      const errorMessage = error.response?.data ? JSON.stringify(error.response.data) : error.message;
      console.error('❌ Master base write FAILED:', {
        error: errorMessage,
        baseId: masterBaseId,
        table: master_table_name,
        fieldsSent: Object.keys(masterFields).slice(0, 10), // First 10 fields for debugging
      });
      results.master_write = {
        success: false,
        error: errorMessage
      };
      // Master write failure is critical - throw error
      throw new Error(`Failed to write to master base: ${errorMessage}`);
    }

    // Write 2: Client-Specific Base (ONLY if clientBaseId was resolved from profile or env)
    console.log(`📤 Client write: ${clientBaseId ? `YES → base ${clientBaseId}, table ${clientTableName}` : 'SKIPPED (no client base ID)'}`);
    if (clientBaseId) {
      try {
        // Retry client write on schema mismatch errors (e.g., UNKNOWN_FIELD_NAME).
        // Airtable rejects the ENTIRE record if any field name is invalid.
        const clientUrl = `https://api.airtable.com/v0/${clientBaseId}/${encodeURIComponent(clientTableName)}`;
        const clientHeaders = {
          'Authorization': `Bearer ${airtableApiKey}`,
          'Content-Type': 'application/json'
        };

        const clientFieldsForWrite = { ...clientFields };
        const removedClientFields = [];

        // Client write may need multiple retries if Airtable rejects unknown fields one-at-a-time.
        // Use a higher ceiling so rich payloads (Apply form) don't silently skip the client write.
        const MAX_CLIENT_WRITE_ATTEMPTS = 12;
        let clientData = null;

        for (let attempt = 1; attempt <= MAX_CLIENT_WRITE_ATTEMPTS; attempt++) {
          try {
            const clientResponse = await axios.post(clientUrl, { fields: clientFieldsForWrite }, { headers: clientHeaders });
            clientData = clientResponse.data;
            break;
          } catch (err) {
            const errData = err?.response?.data;
            const errType = errData?.error?.type;
            const errMessage = errData?.error?.message || err.message;

            // If Airtable says a field name is unknown, remove it and retry.
            if (errType === 'UNKNOWN_FIELD_NAME') {
              const match = String(errMessage).match(/Unknown field name:\s*\"([^\"]+)\"/);
              const badField = match?.[1];
              if (badField && clientFieldsForWrite[badField] !== undefined) {
                delete clientFieldsForWrite[badField];
                removedClientFields.push(badField);
                console.warn(`⚠️  [Client write retry] Removed unknown field "${badField}" and retrying (${attempt}/${MAX_CLIENT_WRITE_ATTEMPTS})`);
                continue;
              }
            }

            // If a select option is invalid and Airtable tells us which field, drop the field and retry.
            if (errType === 'INVALID_MULTIPLE_CHOICE_OPTIONS') {
              const match = String(errMessage).match(/field\s*\"([^\"]+)\"/i);
              const badField = match?.[1];
              if (badField && clientFieldsForWrite[badField] !== undefined) {
                delete clientFieldsForWrite[badField];
                removedClientFields.push(badField);
                console.warn(`⚠️  [Client write retry] Removed invalid select field "${badField}" and retrying (${attempt}/${MAX_CLIENT_WRITE_ATTEMPTS})`);
                continue;
              }
            }

            // Not retryable or we couldn't identify the field; rethrow.
            throw err;
          }
        }

        if (!clientData) {
          throw new Error('Client write failed after retries');
        }

        if (removedClientFields.length > 0) {
          results.client_write_removed_fields = removedClientFields;
        }

        results.client_write = {
          success: true,
          record_id: clientData.id,
          base_id: clientBaseId,
          table: clientTableName
        };
      } catch (error) {
        // Client write failure is NOT critical - log but don't fail
        const errorMessage = error.response?.data ? JSON.stringify(error.response.data) : error.message;
        results.client_write = {
          success: false,
          error: errorMessage
        };
        console.warn(`⚠️  Failed to write to client base ${clientBaseId}:`, errorMessage);
      }
	    } else {
	      results.client_write = {
	        success: false,
	        skipped: true,
	        reason:
	          'No client base ID found. Set PROJECT_ROOT so clients/<client_id>/client-profile.json (or legacy paths) exists, or set ENZO_MALDINI_AIRTABLE_BASE_ID / ENZO_AIRTABLE_BASE_ID for Enzo.'
	      };
	      console.warn(
	        '⚠️  Client write SKIPPED: no client base ID. Check PROJECT_ROOT or set ENZO_MALDINI_AIRTABLE_BASE_ID / ENZO_AIRTABLE_BASE_ID (Enzo).'
	      );
	    }

    const masterLeadId =
      results?.master_write?.success ? results.master_write.record_id : undefined;
    const clientLeadId =
      results?.client_write?.success ? results.client_write.record_id : undefined;

    // Speed-to-lead: a new master lead → Marissa calls them back. Guarded
    // (consented source + business hours) and OFF by default — see
    // speed-to-lead-callback.js. Never blocks or breaks lead capture.
    let speedToLead = null;
    if (masterLeadId) {
      try {
        const speedToLeadCallback = require('./speed-to-lead-callback');
        speedToLead = await speedToLeadCallback.maybeCallBack(
          {
            phone: leadData.phone || leadData.Phone || leadData.phone_number || '',
            source: leadData.source || leadData.Source || '',
            name: leadData.name || normalizedLeadData['First Name'] || '',
            project_type: leadData.project_type || leadData.projectType || '',
            client_id,
          },
          { env: { ...process.env, ...creds } }
        );
      } catch (err) {
        speedToLead = { error: err.message };
        console.error('[dual-write] speed-to-lead callback failed (non-blocking):', err.message);
      }
    }

    return {
      success: true,
      client_id: client_id,
      // Compatibility: some callers expect these at the top-level.
      master_lead_id: masterLeadId,
      client_lead_id: clientLeadId,
      results: results,
      speed_to_lead: speedToLead,
      timestamp: new Date().toISOString()
    };
  }
};// Updated Fri Jan 30 10:25:39 PST 2026
