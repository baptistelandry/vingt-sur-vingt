# Lit la copie d'OpenQuizzDB, y compris ses fichiers JSON abîmés
import json, glob, re
def lire(dossier):
    Q={}
    for f in glob.glob(dossier + '/data/*.json'):
        i=int(re.search(r'_(\d+)\.json',f)[1]); b=open(f,'rb').read()
        try:s=b.decode('utf8')
        except: s=b.decode('cp1252','replace')
        d=None
        for t in (s, re.sub(r',(\s*),',r',\1',s), re.sub(r'("difficulté":\s*)[^\n]*',r'\1 3,',s), re.sub(r'\\(?!["\\/bfnrtu])','',s)):
            try:d=json.loads(t,strict=False);break
            except Exception as e:err=(f,e)
        if d is None:
            # lecture question par question
            q={}
            for lv,bl in re.findall(r'"(débutant|confirmé|expert)":\s*\[(.*?)(?=\n\s*"(?:débutant|confirmé|expert)":|\Z)',s,re.S):
                q[lv]=[]
                for o in re.findall(r'\{[^{}]*\}',bl):
                    try:q[lv].append(json.loads(o,strict=False))
                    except:pass
            th=re.search(r'"thème":\s*"([^\n]*?)",?\n',s)
            d={'thème':th[1] if th else '?','difficulté':'3','quizz':q}
        Q[i]=d
    return Q
