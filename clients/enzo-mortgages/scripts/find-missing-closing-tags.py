#!/usr/bin/env python3
"""
Find missing closing tags by checking JSX structure
"""

import re
from pathlib import Path

FILES_TO_CHECK = [
    "app/services/buying/conventional/page.tsx",
    "app/services/buying/fha/page.tsx",
    "app/services/buying/va/page.tsx",
]

def find_unclosed_tags(filepath):
    """Find unclosed tags in a file"""
    full_path = Path(filepath)
    if not full_path.exists():
        print(f"  ⚠️  File not found: {filepath}")
        return
    
    with open(full_path, 'r') as f:
        lines = f.readlines()
    
    stack = []
    issues = []
    
    for i, line in enumerate(lines, 1):
        # Find opening tags
        for match in re.finditer(r'<(\w+)([^>]*?)(/)?>', line):
            tag_name = match.group(1)
            attrs = match.group(2)
            is_self_closing = match.group(3) == '/' or tag_name.lower() in ['img', 'image', 'br', 'hr', 'input', 'meta', 'link']
            
            if not is_self_closing:
                stack.append((tag_name, i, line.strip()[:50]))
        
        # Find closing tags
        for match in re.finditer(r'</(\w+)>', line):
            tag_name = match.group(1)
            
            # Find matching opening tag
            found = False
            for j in range(len(stack) - 1, -1, -1):
                if stack[j][0] == tag_name:
                    stack.pop(j)
                    found = True
                    break
            
            if not found:
                issues.append(f"Line {i}: Unexpected closing tag </{tag_name}>")
    
    # Report unclosed tags
    if stack:
        print(f"\n{filepath}:")
        print(f"  Unclosed tags:")
        for tag_name, line_num, context in stack:
            print(f"    Line {line_num}: <{tag_name}> - {context}")
        return len(stack)
    elif issues:
        print(f"\n{filepath}:")
        print(f"  Issues:")
        for issue in issues[:5]:
            print(f"    {issue}")
        return len(issues)
    else:
        return 0

def main():
    base_dir = Path(__file__).parent.parent
    total_issues = 0
    
    print("Finding missing closing tags...")
    print()
    
    for filepath in FILES_TO_CHECK:
        full_path = base_dir / filepath
        issues = find_unclosed_tags(full_path)
        total_issues += issues
    
    print()
    print(f"Total issues found: {total_issues}")

if __name__ == "__main__":
    main()
