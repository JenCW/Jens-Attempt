#!/usr/bin/env python3
"""
Fix parallax removal errors - replace malformed Imagesrc= with proper <Image> tags
"""

import re
import os
from pathlib import Path

FILES_TO_FIX = [
    "app/services/buying/page.tsx",
    "app/services/buying/first-time/page.tsx",
    "app/services/buying/va/page.tsx",
    "app/services/buying/conventional/page.tsx",
    "app/blog/page.tsx",
    "app/about/page.tsx",
    "app/services/buying/fha/page.tsx",
    "app/services/buying/jumbo/page.tsx",
    "app/services/non-qm/page.tsx",
    "app/contact/page.tsx",
    "app/services/refinance/page.tsx",
]

def fix_file(filepath):
    """Fix malformed Image tags"""
    full_path = Path(filepath)
    if not full_path.exists():
        print(f"  ⚠️  File not found: {filepath}")
        return False
    
    with open(full_path, 'r') as f:
        content = f.read()
    
    original_content = content
    
    # Fix malformed Imagesrc= tags
    # Pattern: <Imagesrc={...} or <Imagesrc="/path"
    # Replace with: <Image src={...} or <Image src="/path"
    content = re.sub(r'<Imagesrc=', '<Image src=', content)
    
    # Fix .strip() in className attributes
    content = re.sub(r'className="([^"]*)\s*"\.strip\(\)', r'className="\1"', content)
    content = re.sub(r'className="([^"]*)\s*\.strip\(\)', r'className="\1"', content)
    
    # Fix duplicate Image imports
    content = re.sub(r'import Image from "next/image";\s*\n\s*import Image from "next/image";', 'import Image from "next/image";', content)
    
    # Fix nested div structure - remove extra wrapper divs
    # Pattern: <div className="absolute inset-0 "><div className="absolute inset-0">
    # Replace with: <div className="absolute inset-0 z-0">
    content = re.sub(
        r'<div className="absolute inset-0\s*">\s*<div className="absolute inset-0">',
        '<div className="absolute inset-0 z-0">',
        content
    )
    
    # Remove extra closing </div> tags that were left behind
    # This is tricky, so we'll be conservative
    content = re.sub(r'</div>\s*</div>\s*(?=\s*<div className="absolute inset-0 bg-gradient)', '</div>', content)
    
    if content != original_content:
        with open(full_path, 'w') as f:
            f.write(content)
        return True
    return False

def main():
    base_dir = Path(__file__).parent.parent
    updated = 0
    
    print("Fixing parallax removal errors...")
    print()
    
    for filepath in FILES_TO_FIX:
        full_path = base_dir / filepath
        print(f"Processing: {filepath}")
        if fix_file(full_path):
            print(f"  ✅ Fixed")
            updated += 1
        else:
            print(f"  ⏭️  No fixes needed")
    
    print()
    print(f"✅ Fixed: {updated} files")

if __name__ == "__main__":
    main()
