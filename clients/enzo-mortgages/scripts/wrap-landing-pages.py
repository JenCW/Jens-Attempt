#!/usr/bin/env python3
"""
Wrap all landing pages with LandingPageLayout
Implements Phase 0: Two-System Architecture
"""

import re
import os

landing_pages = [
    "app/landing/va-loan/page.tsx",
    "app/landing/buying/page.tsx",
    "app/landing/refinance/page.tsx",
    "app/landing/cash-out/page.tsx",
    "app/landing/investment/page.tsx",
]

phone = "+19495220606"
phone_display = "(949) 522-0606"

for filepath in landing_pages:
    if not os.path.exists(filepath):
        print(f"⚠️  File not found: {filepath}")
        continue

    with open(filepath, 'r') as f:
        content = f.read()

    # Check if already wrapped
    if 'LandingPageLayout' in content:
        print(f"✓ Already wrapped: {filepath}")
        continue

    # Add import at the top (after other imports)
    if 'import LandingPageLayout' not in content:
        # Find the last import statement
        imports = re.findall(r'^import .+ from .+;$', content, re.MULTILINE)
        if imports:
            last_import = imports[-1]
            content = content.replace(
                last_import,
                f'{last_import}\nimport LandingPageLayout from "@/app/components/LandingPageLayout";'
            )

    # Replace all instances of return ( <div className="min-h-screen with LandingPageLayout
    content = re.sub(
        r'return \(\s*<div className="min-h-screen([^>]*)>',
        f'return (\n    <LandingPageLayout phoneNumber="{phone}" phoneDisplay="{phone_display}">',
        content
    )

    # Replace closing </div> before the final ); with </LandingPageLayout>
    # Find the last </div> before );
    content = re.sub(
        r'</div>\s*\);\s*\}$',
        '</LandingPageLayout>\n  );\n}',
        content,
        flags=re.MULTILINE
    )

    with open(filepath, 'w') as f:
        f.write(content)

    print(f"✓ Wrapped: {filepath}")

print("\n✅ All landing pages wrapped with LandingPageLayout")
print(f"   Phone: {phone_display}")
print(f"   Layout: Logo + Phone only (no nav)")
