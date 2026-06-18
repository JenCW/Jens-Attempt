#!/usr/bin/env python3
import re
import os
import sys

# Define button style replacements (VA landing page style)
PRIMARY_BTN = 'inline-flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground font-semibold rounded hover:bg-primary/90 transition-colors'
OUTLINE_BTN = 'inline-flex items-center gap-2 px-8 py-4 bg-transparent border border-primary text-primary font-semibold rounded hover:bg-primary hover:text-primary-foreground transition-colors'

# All files with btn-luxury classes
files = [
    "app/components/MobileMenu.tsx",
    "app/components/VideoModal.tsx",
    "app/components/ValuationForm.tsx",
    "app/components/ApplyForm.tsx",
    "app/components/AvailabilitySection.tsx",
    "app/components/LeadMagnet.tsx",
    "app/components/LiveRates.tsx",
    "app/components/LoanFinderTool.tsx",
    "app/components/CalculatorSection.tsx",
    "app/components/FlipCard.tsx",
    "app/components/InvestorCalculator.tsx",
    "app/page.tsx",
    "app/about/page.tsx",
    "app/apply/page.tsx",
    "app/contact/page.tsx",
    "app/tools/page.tsx",
    "app/tools/calculator/CalculatorClient.tsx",
    "app/tools/down-payment/page.tsx",
    "app/tools/book/page.tsx",
    "app/tools/rates/page.tsx",
    "app/tools/resources/page.tsx",
    "app/services/page.tsx",
    "app/services/non-qm/page.tsx",
    "app/services/refinance/page.tsx",
    "app/services/buying/page.tsx",
    "app/services/buying/va/page.tsx",
    "app/services/buying/first-time/page.tsx",
    "app/services/buying/jumbo/page.tsx",
    "app/services/buying/fha/page.tsx",
    "app/services/buying/conventional/page.tsx",
    "app/services/refinance/cash-out/page.tsx",
    "app/services/refinance/streamline/page.tsx",
    "app/services/refinance/rate-term/page.tsx",
    "app/services/non-qm/dscr/page.tsx",
    "app/services/non-qm/bank-statement/page.tsx",
    "app/services/non-qm/foreign-national/page.tsx",
    "app/services/non-qm/asset-based/page.tsx",
    "app/services/non-qm/pnl/page.tsx",
    "app/services/va-loans/page.tsx",
    "app/services/first-time-buyer/page.tsx",
    "app/services/cash-out-refinance/page.tsx",
    "app/services/foreign-national/page.tsx",
    "app/services/emergency-cash/page.tsx",
    "app/landing/page.tsx",
    "app/landing/va-loan/page.tsx",
    "app/landing/buying/page.tsx",
    "app/landing/cash-out/page.tsx",
    "app/landing/refinance/page.tsx",
    "app/landing/investment/page.tsx",
]

def update_button_styles(content):
    """Replace btn-luxury classes with VA landing page button styles"""

    # Replace btn-luxury-outline first (more specific pattern)
    # Preserve additional utility classes like w-full, disabled:opacity-50, etc.
    def replace_outline(match):
        full_match = match.group(0)
        classes = match.group(1) if match.group(1) else ""

        # Extract additional classes that aren't btn-luxury related
        additional = []
        for cls in classes.split():
            if not cls.startswith('btn-luxury'):
                additional.append(cls)

        if additional:
            return f'className="{OUTLINE_BTN} {" ".join(additional)}"'
        return f'className="{OUTLINE_BTN}"'

    content = re.sub(
        r'className="([^"]*btn-luxury-outline[^"]*)"',
        replace_outline,
        content
    )

    # Replace btn-luxury (primary button)
    def replace_primary(match):
        full_match = match.group(0)
        classes = match.group(1) if match.group(1) else ""

        # Extract additional classes that aren't btn-luxury related
        additional = []
        for cls in classes.split():
            if not cls.startswith('btn-luxury') and cls not in ['inline-flex', 'items-center', 'gap-2', 'px-8', 'py-4', 'rounded']:
                additional.append(cls)

        if additional:
            return f'className="{PRIMARY_BTN} {" ".join(additional)}"'
        return f'className="{PRIMARY_BTN}"'

    content = re.sub(
        r'className="([^"]*btn-luxury[^"]*)"',
        replace_primary,
        content
    )

    return content

total_updated = 0
total_skipped = 0
total_not_found = 0

print("🔄 Updating all button styles to VA landing page design...\n")

for filepath in files:
    if not os.path.exists(filepath):
        print(f"⚠️  File not found: {filepath}")
        total_not_found += 1
        continue

    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    original_content = content
    content = update_button_styles(content)

    if content != original_content:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"✅ Updated: {filepath}")
        total_updated += 1
    else:
        total_skipped += 1

print(f"\n{'='*60}")
print(f"📊 Summary:")
print(f"  ✅ Updated: {total_updated} files")
print(f"  ⏭️  Skipped: {total_skipped} files (no btn-luxury classes found)")
print(f"  ⚠️  Not found: {total_not_found} files")
print(f"{'='*60}")
print(f"\n✨ Button style update complete!")
