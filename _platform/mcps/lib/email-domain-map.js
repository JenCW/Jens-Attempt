/**
 * Email Domain to Client ID Mapping
 * 
 * Maps email domains to client IDs for automatic portal access.
 * Used by get-client-id-by-email automation.
 */

module.exports = {
  // Email domain → client_id mapping
  // Format: domain (lowercase, no @) → client_id
  domainMap: {
    // Company domain
    "brandedandflow.com": "brandedflow",
    
    // Client domains
    "enzomortgages.com": "enzo-mortgages",
    "aqremodeling.com": "aq-remodeling",
    
    // Add more client domains as needed
    // "clientdomain.com": "client-id",
  },

  /**
   * Get client ID from email domain
   * @param {string} email - Email address
   * @returns {string|null} - Client ID or null if not found
   */
  getClientIdByDomain(email) {
    if (!email || typeof email !== 'string') {
      return null;
    }

    const emailLower = email.toLowerCase().trim();
    const parts = emailLower.split('@');
    
    if (parts.length !== 2) {
      return null;
    }

    const domain = parts[1];
    return this.domainMap[domain] || null;
  },

  /**
   * Check if domain is in mapping
   * @param {string} email - Email address
   * @returns {boolean}
   */
  hasDomainMapping(email) {
    return this.getClientIdByDomain(email) !== null;
  },

  /**
   * Add new domain mapping (runtime)
   * @param {string} domain - Domain (without @)
   * @param {string} clientId - Client ID
   */
  addDomainMapping(domain, clientId) {
    this.domainMap[domain.toLowerCase()] = clientId;
  },
};
