#!/usr/bin/env python3
"""
Fix malformed closing tags: </div></div> and </div></div></div>
These were created when removing parallax wrapper divs
"""

import re
from pathlib import Path

FILES_TO_FIX = [
    "app/about/page.tsx",
    "app/blog/page.tsx",
    "app/contact/page.tsx",
    "app/services/buying/conventional/page.tsx",
    "app/services/buying/fha/page.tsx",
    "app/services/buying/va/page.tsx",
    "app/services/buying/first-time/page.tsx",
    "app/services/buying/jumbo/page.tsx",
    "app/services/refinance/page.tsx",
    "app/services/non-qm/page.tsx",
]

def fix_file(filepath):
    """Fix malformed closing tags"""
    full_path = Path(filepath)
    if not full_path.exists():
        print(f"  ⚠️  File not found: {filepath}")
        return False
    
    with open(full_path, 'r') as f:
        content = f.read()
    
    original_content = content
    
    # Fix </div></div> on same line - split them
    content = re.sub(r'</div></div>', '</div>\n          </div>', content)
    
    # Fix </div></div></div> on same line - split them
    content = re.sub(r'</div></div></div>', '</div>\n            </div>\n          </div>', content)
    
    # Fix extra closing div after Image component (common pattern)
    # Pattern: </div>\n        </div> after Image with no opening div
    # This is tricky, so we'll be conservative
    
    if content != original_content:
        with open(full_path, 'w') as f:
            f.write(content)
        return True
    return False

def main():
    base_dir = Path(__file__).parent.parent
    updated = 0
    
    print("Fixing malformed closing tags...")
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
