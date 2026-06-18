#!/usr/bin/env python3
"""
Remove all parallax from Enzo Mortgages site:
1. Replace ParallaxImage imports with Image imports
2. Replace ParallaxImage components with Image components
3. Remove parallax-ferrari and parallax-ferrari-bg classes
"""

import re
import os
from pathlib import Path

# Files to update (excluding component files themselves)
FILES_TO_UPDATE = [
    "app/services/buying/fha/page.tsx",
    "app/about/page.tsx",
    "app/services/non-qm/page.tsx",
    "app/services/buying/conventional/page.tsx",
    "app/services/buying/page.tsx",
    "app/services/buying/first-time/page.tsx",
    "app/contact/page.tsx",
    "app/services/buying/jumbo/page.tsx",
    "app/services/refinance/page.tsx",
    "app/services/buying/va/page.tsx",
    "app/blog/page.tsx",
]

def update_file(filepath):
    """Update a single file to remove parallax"""
    full_path = Path(filepath)
    if not full_path.exists():
        print(f"  ⚠️  File not found: {filepath}")
        return False
    
    with open(full_path, 'r') as f:
        content = f.read()
    
    original_content = content
    
    # 1. Replace ParallaxImage import with Image import
    content = re.sub(
        r'import ParallaxImage from ["\']([^"\']+)["\'];',
        r'import Image from "next/image";',
        content
    )
    
    # 2. Replace ParallaxProvider wrapper (remove opening and closing tags)
    content = re.sub(r'<ParallaxProvider>', '', content)
    content = re.sub(r'</ParallaxProvider>', '', content)
    
    # 3. Replace ParallaxSection with regular section (if used)
    # This is more complex, so we'll handle it case by case
    
    # 4. Replace ParallaxImage component usage with Image
    # Pattern: <ParallaxImage ... speed={...} ... />
    # Replace with: <Image ... />
    def replace_parallax_image(match):
        # Extract all props except speed
        props = match.group(1)
        # Remove speed prop if present
        props = re.sub(r'speed=\{[^}]+\}[,\s]*', '', props)
        props = re.sub(r',\s*speed=\{[^}]+\}', '', props)
        return f'<Image{props} />'
    
    # Match ParallaxImage with various prop patterns
    content = re.sub(
        r'<ParallaxImage\s+([^>]+?)\s*/>',
        replace_parallax_image,
        content,
        flags=re.DOTALL
    )
    
    # 5. Remove parallax-ferrari and parallax-ferrari-bg classes
    content = re.sub(
        r'className="([^"]*)\s*parallax-ferrari(\s[^"]*)?"',
        lambda m: f'className="{m.group(1).strip()} {m.group(2) or ""}".strip()',
        content
    )
    content = re.sub(
        r'className="([^"]*)\s*parallax-ferrari-bg(\s[^"]*)?"',
        lambda m: f'className="{m.group(1).strip()} {m.group(2) or ""}".strip()',
        content
    )
    
    # Clean up empty className attributes
    content = re.sub(r'className="\s*"', '', content)
    content = re.sub(r'className="\s+', 'className="', content)
    
    # 6. Remove parallax-ferrari wrapper divs (simplify structure)
    # Replace: <div className="... parallax-ferrari"><div className="... parallax-ferrari-bg"> with just the inner content
    # This is complex, so we'll do a simpler replacement
    content = re.sub(
        r'<div\s+className="[^"]*parallax-ferrari[^"]*">\s*<div\s+className="[^"]*parallax-ferrari-bg[^"]*">',
        '<div className="absolute inset-0 z-0">',
        content,
        flags=re.DOTALL
    )
    
    # Remove closing tags for removed divs (if they exist)
    content = re.sub(r'</div>\s*</div>\s*(?=</div>)', '</div>', content)
    
    if content != original_content:
        with open(full_path, 'w') as f:
            f.write(content)
        return True
    return False

def main():
    base_dir = Path(__file__).parent.parent
    updated = 0
    skipped = 0
    
    print("Removing parallax from Enzo Mortgages site...")
    print()
    
    for filepath in FILES_TO_UPDATE:
        full_path = base_dir / filepath
        print(f"Processing: {filepath}")
        if update_file(full_path):
            print(f"  ✅ Updated")
            updated += 1
        else:
            print(f"  ⏭️  No changes needed")
            skipped += 1
    
    print()
    print(f"✅ Updated: {updated} files")
    print(f"⏭️  Skipped: {skipped} files")

if __name__ == "__main__":
    main()
