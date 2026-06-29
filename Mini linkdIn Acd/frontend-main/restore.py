import json
import re

transcript_path = r'C:\Users\hp\.gemini\antigravity-ide\brain\43e5e4cd-289d-4dce-a600-01b0a83bc366\.system_generated\logs\transcript.jsonl'
target_file = r'c:\Mini linkdIn Acd\Mini linkdIn Acd\frontend-main\src\pages\OffresStage.jsx'

with open(transcript_path, 'r', encoding='utf-8') as f:
    lines = f.readlines()

log_content = None
for line in lines:
    try:
        data = json.loads(line)
        if data.get('type') == 'TOOL_RESPONSE' and 'OffresStage.jsx' in data.get('content', '') and 'Total Lines: 669' in data.get('content', ''):
            log_content = data['content']
            break
    except Exception as e:
        pass

if not log_content:
    print('Could not find log content')
    exit(1)

match = re.search(r'1: import React.*?669:\s+', log_content, re.DOTALL)
if match:
    code_with_numbers = match.group(0)
    clean_code = re.sub(r'(?m)^\d+:\s?', '', code_with_numbers)
    
    clean_code = clean_code.replace('import React, { useEffect, useState, useMemo } from "react";', 'import React, { useEffect, useState, useMemo } from "react";\nimport { useSearchParams } from "react-router-dom";')
    
    hook_injection = """    const { toasts, addToast, removeToast } = useToast();

    const [searchParams, setSearchParams] = useSearchParams();

    useEffect(() => {
        const checkQueryId = () => {
            const idParam = searchParams.get("id");
            if (idParam && offres.length > 0) {
                const targetOffre = offres.find(o => o.idOffre.toString() === idParam);
                if (targetOffre) {
                    setOffreSelectionnee(targetOffre);
                    setShowPostulerModal(true);
                    
                    const newParams = new URLSearchParams(searchParams);
                    newParams.delete("id");
                    setSearchParams(newParams, { replace: true });
                }
            }
        };
        checkQueryId();
    }, [searchParams, offres, setSearchParams]);"""
    
    clean_code = clean_code.replace('    const { toasts, addToast, removeToast } = useToast();', hook_injection)
    clean_code = clean_code.replace('"Content-Type": "multipart/form-data"', '')

    with open(target_file, 'w', encoding='utf-8') as out:
        out.write(clean_code)
    print('File restored and modified successfully.')
else:
    print('Could not extract code via regex.')
