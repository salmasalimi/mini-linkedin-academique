import json
import re

transcript_path = r'C:\Users\hp\.gemini\antigravity-ide\brain\43e5e4cd-289d-4dce-a600-01b0a83bc366\.system_generated\logs\transcript.jsonl'
target_file = r'c:\Mini linkdIn Acd\Mini linkdIn Acd\frontend-main\src\pages\Internships.jsx'

found_content = None

with open(transcript_path, 'r', encoding='utf-8') as f:
    for line in f:
        try:
            step = json.loads(line)
            if step.get('type') == 'PLANNER_RESPONSE':
                pass # usually output is in TOOL_RESPONSE, wait... what if it's in a different step type?
            
            # Let's just blindly search the raw string since we know the exact text we want
        except:
            pass

# Fallback: Parse the raw string since JSON might be nested.
with open(transcript_path, 'r', encoding='utf-8') as f:
    raw_text = f.read()

# We need the most recent view_file output.
matches = re.finditer(r'(1: import React, { useState, useEffect, useMemo } from.*?)(?:The above content shows the entire|The above content does NOT)', raw_text, re.DOTALL)
matches_list = list(matches)

if matches_list:
    last_match = matches_list[-1].group(1)
    
    # Process lines
    lines = last_match.split('\\n')
    cleaned_lines = []
    for l in lines:
        # Some lines might have the format <number>: 
        l = re.sub(r'^\d+: ', '', l)
        # Handle literal backslash-n if it was in the code
        l = l.replace('\\"', '"').replace('\\\\', '\\')
        cleaned_lines.append(l)
        
    with open(target_file, 'w', encoding='utf-8') as out:
        out.write('\n'.join(cleaned_lines))
    print("Successfully recovered")
else:
    print("Could not find match")
