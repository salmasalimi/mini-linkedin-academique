import json
import re

transcript_path = r'C:\Users\hp\.gemini\antigravity-ide\brain\43e5e4cd-289d-4dce-a600-01b0a83bc366\.system_generated\logs\transcript.jsonl'
target_file = r'c:\Mini linkdIn Acd\Mini linkdIn Acd\frontend-main\src\pages\Internships.jsx'

target_content = ""

def search_for_output(d):
    global target_content
    if isinstance(d, dict):
        for k, v in d.items():
            if isinstance(v, str) and 'Internships.jsx' in v and 'Total Lines: 654' in v and '1: import React' in v:
                target_content = v
                return True
            if search_for_output(v):
                return True
    elif isinstance(d, list):
        for item in d:
            if search_for_output(item):
                return True
    return False

with open(transcript_path, 'r', encoding='utf-8') as f:
    for line in f:
        try:
            step = json.loads(line)
            search_for_output(step)
        except:
            pass

if target_content:
    lines = target_content.split('\n')
    cleaned_lines = []
    started = False
    
    for line in lines:
        if line.startswith('1: '):
            started = True
            
        if started:
            if re.match(r'^\d+: ', line):
                cleaned_lines.append(re.sub(r'^\d+: ', '', line))
            elif line.startswith('The above content shows the entire') or line.startswith('The above content does NOT show'):
                break
                
    with open(target_file, 'w', encoding='utf-8') as f:
        f.write('\n'.join(cleaned_lines))
    print("Recovered Internships.jsx successfully.")
else:
    print("Could not find the file content in the transcript.")
