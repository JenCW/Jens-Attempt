#!/usr/bin/env python3
"""
Properly wrap landing pages with LandingPageLayout
Handles both the return statement and the submitted success return
"""

import re

def wrap_va_loan():
    filepath = "app/landing/va-loan/page.tsx"
    with open(filepath, 'r') as f:
        content = f.read()

    # Add import
    if 'import LandingPageLayout' not in content:
        content = content.replace(
            'import RefinanceLeadCalculator from "@/app/components/RefinanceLeadCalculator";',
            'import RefinanceLeadCalculator from "@/app/components/RefinanceLeadCalculator";\nimport LandingPageLayout from "@/app/components/LandingPageLayout";'
        )

    # Fix the submitted return (around line 251)
    content = content.replace(
        '''  if (submitted) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center px-6">''',
        '''  if (submitted) {
    return (
      <LandingPageLayout phoneNumber="+19495220606" phoneDisplay="(949) 522-0606">
        <div className="min-h-screen bg-zinc-950 flex items-center justify-center px-6">'''
    )

    # Find the closing of submitted section and wrap it
    # Look for the pattern before "return (" which is the main return
    content = re.sub(
        r'(\s+</Link>\s+</motion\.div>\s+</div>\s+\);\s+}\s+)(// Schema\.org)',
        r'\1      </div>\n      </LandingPageLayout>\n    );\n  }\n\n  \2',
        content
    )

    # Fix the main return
    content = content.replace(
        '''  return (
    <div className="min-h-screen flex flex-col">''',
        '''  return (
    <LandingPageLayout phoneNumber="+19495220606" phoneDisplay="(949) 522-0606">'''
    )

    # Fix the closing (last </div> before );)
    content = re.sub(
        r'(</section>\s+)</div>(\s+\);\s+})\s*$',
        r'\1</LandingPageLayout>\2',
        content
    )

    with open(filepath, 'w') as f:
        f.write(content)

    print(f"✓ Fixed: {filepath}")

def wrap_other_landing_pages():
    pages = [
        "app/landing/buying/page.tsx",
        "app/landing/refinance/page.tsx",
        "app/landing/cash-out/page.tsx",
        "app/landing/investment/page.tsx",
    ]

    for filepath in pages:
        try:
            with open(filepath, 'r') as f:
                content = f.read()

            # Add import if not present
            if 'import LandingPageLayout' not in content:
                # Find last import
                last_import_match = list(re.finditer(r'^import .+ from .+;$', content, re.MULTILINE))
                if last_import_match:
                    pos = last_import_match[-1].end()
                    content = content[:pos] + '\nimport LandingPageLayout from "@/app/components/LandingPageLayout";' + content[pos:]

            # Wrap return statement
            content = re.sub(
                r'return \(\s*<(div|>)',
                f'return (\n    <LandingPageLayout phoneNumber="+19495220606" phoneDisplay="(949) 522-0606">\n      <',
                content,
                count=1
            )

            # Close the wrapper (find last closing tag before final );}
            content = re.sub(
                r'(</(?:div|section)>)\s*\);\s*}\s*$',
                r'\1\n    </LandingPageLayout>\n  );\n}\n',
                content
            )

            with open(filepath, 'w') as f:
                f.write(content)

            print(f"✓ Wrapped: {filepath}")
        except Exception as e:
            print(f"✗ Error with {filepath}: {e}")

if __name__ == "__main__":
    wrap_va_loan()
    wrap_other_landing_pages()
    print("\n✅ All landing pages properly wrapped with LandingPageLayout")
