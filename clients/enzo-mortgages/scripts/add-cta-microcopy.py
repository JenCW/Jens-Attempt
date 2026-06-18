#!/usr/bin/env python3
"""
Add reassuring microcopy below primary CTAs on landing pages
High-impact conversion optimization
"""

import re

landing_pages = [
    "app/landing/va-loan/page.tsx",
    "app/landing/buying/page.tsx",
    "app/landing/refinance/page.tsx",
    "app/landing/cash-out/page.tsx",
    "app/landing/investment/page.tsx",
]

# Microcopy variations
microcopy_variations = {
    "No credit pull": "No credit pull",
    "Takes 60 seconds": "Takes 60 seconds",
    "100% free": "100% free, no obligation",
    "Instant estimate": "Get instant estimate",
}

# Pattern to find primary CTA buttons (looking for className with bg-primary)
button_pattern = r'(className="[^"]*bg-primary[^"]*">\s*\n\s*)([^\n<]+)(\s*<[^>]*/>)?(\s*\n\s*</[ab])'

def add_microcopy_if_missing(content, filepath):
    """Add microcopy below CTAs that don't have it"""
    changes = 0

    # Look for primary CTA buttons without microcopy
    def replace_cta(match):
        nonlocal changes
        full_match = match.group(0)

        # Check if microcopy already exists after this button
        next_50_chars = content[match.end():match.end()+100]
        if 'No credit pull' in next_50_chars or 'Takes 60' in next_50_chars:
            return full_match  # Already has microcopy

        # Add microcopy
        button_text = match.group(2).strip()
        closing_tag = match.group(4)

        # Choose appropriate microcopy
        if 'Get' in button_text or 'See' in button_text or 'Check' in button_text:
            microcopy = '              <p className="text-center text-sm text-muted-foreground mt-2">No credit pull • Takes 60 seconds</p>'
        else:
            microcopy = '              <p className="text-center text-sm text-muted-foreground mt-2">100% free, no obligation</p>'

        changes += 1
        return full_match + '\n' + microcopy

    new_content = re.sub(button_pattern, replace_cta, content, flags=re.MULTILINE)

    return new_content, changes

for filepath in landing_pages:
    try:
        with open(filepath, 'r') as f:
            content = f.read()

        new_content, changes = add_microcopy_if_missing(content, filepath)

        if changes > 0:
            with open(filepath, 'w') as f:
                f.write(new_content)
            print(f"✓ Added {changes} microcopy instances: {filepath}")
        else:
            print(f"• No changes needed: {filepath}")
    except Exception as e:
        print(f"✗ Error with {filepath}: {e}")

print("\n✅ CTA microcopy addition complete")
