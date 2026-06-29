import json
import re

transcript_path = r'C:\Users\hp\.gemini\antigravity-ide\brain\43e5e4cd-289d-4dce-a600-01b0a83bc366\.system_generated\logs\transcript.jsonl'
target_file = r'c:\Mini linkdIn Acd\Mini linkdIn Acd\frontend-main\src\pages\Internships.jsx'

target_content = ""
found = False

with open(transcript_path, 'r', encoding='utf-8') as f:
    for line in f:
        try:
            step = json.loads(line)
            if step.get('type') == 'TOOL_RESPONSE' and step.get('source') == 'SYSTEM':
                for res in step.get('tool_responses', []):
                    if res.get('name') == 'default_api:view_file':
                        output = res.get('output', '')
                        if 'Internships.jsx' in output and 'Total Lines: 654' in output:
                            target_content = output
                            found = True
        except:
            pass

if found:
    # Clean up the view_file prefix
    # The actual file content starts after "The following code has been modified... leading space.\n"
    # Or we can just extract lines that start with numbers.
    lines = target_content.split('\n')
    cleaned_lines = []
    started = False
    
    for line in lines:
        if line.startswith('1: '):
            started = True
            
        if started:
            if re.match(r'^\d+: ', line):
                cleaned_lines.append(re.sub(r'^\d+: ', '', line))
            elif line.startswith('The above content shows the entire'):
                break
                
    with open(target_file, 'w', encoding='utf-8') as f:
        f.write('\n'.join(cleaned_lines))
    print("Recovered Internships.jsx successfully.")
else:
    print("Could not find the file content in the transcript.")
