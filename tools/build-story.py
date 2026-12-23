import re,json
from pathlib import Path
s=Path('docs/heartbeats-story-script-v2.md').read_text()
s=s[s.index('# 序章｜'):s.index('# 幕後資料')]
chapters=['序章｜故事尚未寫下的那一頁','第一章｜恰好遇見你','第二章｜比朋友多一點','第三章｜兩個人的日常','第四章｜愛並不總是晴天','第五章｜未來的我們']
bgs=dict(zip('P00 S01 S06 I01 I06 I02 S16 S11 I07 S02 S07 I16 I11 S17 S03 B01 I03 S18 I12 I08 S12 I17 B02 S19 I09 S13 B03a B03b B04 I13 S14 I14 S08 I18 S09 I19 S04 I04 P01 S10 I10 S05 I05 S20 I20 B05 I15 S15 REVEAL P02'.split(),'library classroom corridor canteen dorm library market canteen dorm track classroom cafe library street path cafe cafe path dorm library cinema cafe store dorm dorm dorm dorm dorm cafe rain corridor canteen club canteen library track cafe path cafe cafe dorm restaurant path gate path store roof roof library library'.split()))
chat=set('S06 I06 I07 I12 S19 I09 S13 B03b I10 B05 I15'.split())
locs={'library':'圖書館','classroom':'教室','corridor':'教學大樓','canteen':'校園餐廳','dorm':'宿舍','track':'操場','cafe':'咖啡館','market':'夕陽市集','path':'校園步道','street':'商店街','store':'便利商店','cinema':'電影院','rain':'雨天走廊','club':'社團','restaurant':'餐廳','gate':'校門','roof':'天台','exhibition':'展覽','photobooth':'拍貼機','cafe-night':'夜晚咖啡館'}
def branchbg(t,default):
    for k,v in [('拍貼','photobooth'),('晚餐店','restaurant'),('展覽','exhibition'),('雨天教室','classroom'),('夜間通話','dorm'),('晚間電話','dorm'),('夜晚電話','dorm'),('隔日校園','path'),('商店','store'),('咖啡館','cafe'),('安靜店內','cafe-night'),('教室走廊','corridor'),('走廊','corridor'),('教學樓','corridor'),('步道','path'),('圖書館','library'),('宿舍','dorm'),('餐廳','restaurant'),('校外街景','street'),('操場','track'),('自己的週末','path'),('附近座位','cafe'),('社團','club')]:
        if k in t:return v
    return default
def emo(t):
    for chars,kind in [('困惑、認真、意外、專注、冷靜','confused'),('失落、歉疚、不安','sad'),('害羞','shy'),('安心、理解、溫暖、體貼、尊重、放鬆','comfort'),('快、喜、雀躍、微笑、期待、甜蜜、感動、幸、俏皮、興奮、驚喜','happy')]:
        if any(x in t for x in chars.split('、')):return kind
    return 'neutral'
def paragraphs(t):
    return [re.sub(r'^>\s*','',v.strip(),flags=re.M).replace('**','').replace('\n','\n') for v in re.split(r'\n\s*\n',t.strip()) if v.strip()]
bfields={'B01':('socialDisclosure',['public_tag','public_no_tag','private']),'B02':('interactingBoundaries',['ambiguous_content','late_private_emotion','disclosure_agreement','uncertain']),'B03a':('partnerStandard',['notify_after_ok','coordinate_before','keep_agreement']),'B03b':('selfStandard',['notify_after_ok','coordinate_before','keep_agreement']),'B04':('privacy',['private_conversations','context_with_consent','limited_voluntary_sharing']),'B05':('commitmentBoundaries',['ambiguous_interaction','deception','broken_agreement','uncertain']),'P00':('genderPreference',['male','female','any']),'P01':('relationMood',['continue','reflect']),'P02':('ending',['together','reflect','self'])}
fallback={'B02':['對方點點頭，和你一起討論什麼內容會讓彼此不舒服。']*4,'B03a':['對方認真聽你說，了解了你的期待。']*3,'B03b':['你先陪朋友聊天，之後向伴侶說明，再商量補上的時間。','對方回覆：「好，那我們改個時間。」','你關心朋友、另約時間，原定通話如期開始。'],'B04':['你們沒有查看手機，轉而討論彼此需要的界線。','對方說明當時的情況，沒有展示朋友的完整對話。','你們先確認彼此是否願意，並尊重第三方的隱私。'],'B05':['對方聽完：「這些事情，真的不能只靠自己猜對方的標準。」']*4,'P01':['兩人輕輕碰杯。','對方說：「好，我們不用現在就給答案。」'],'P02':['對方安靜地聽完你的話。']*3}
nodes=[]; endings={}; chapter=0
segments=re.split(r'(?m)^(#{1,2}) (.+)\n',s)
for i in range(1,len(segments),3):
    lvl,title,body=segments[i:i+3]
    body=body.strip().strip('-').strip()
    if lvl=='#':
        if title in chapters:chapter=chapters.index(title)
        if title.startswith('最終彩蛋'):
            t=body.split('轉場至結果頁')[0]
            epilogue=paragraphs(t)
        continue
    if title.startswith('ENDING'):
        k=['together','reflect','self'][int(title[7:9])-1]
        endings[k]={'title':title.split('｜')[1],'text':paragraphs(body.split('畫面：')[0]),'background':{'together':'gate','reflect':'library','self':'path'}[k]}
        continue
    m=re.match(r'([SIBP]\d+[ab]?)｜(.*)',title)
    if m:id,name=m.groups()
    elif title.startswith('回到故事開始'):
        id='REVEAL';name='回到故事開始的地方'
    else:continue
    name=re.sub(r'（.*?）','',name)
    lines=body.splitlines()
    scene=next((l[3:].strip() for l in lines if l.startswith('畫面：')),'黃昏，圖書館')
    before=body.split('\n- ')[0]
    before='\n'.join(l for l in before.splitlines() if not l.startswith(('畫面：','**玩家選擇','玩家可複選')))
    n={'id':id,'chapter':chapter,'title':name,'scene':scene,'background':bgs[id],'location':locs[bgs[id]],'mode':'chat' if id in chat else 'story','text':paragraphs(before),'options':[]}
    if id=='REVEAL':
        n['text']=paragraphs('你再次回到那個熟悉的角落。深紅色筆記本裡，裝著那些相遇、笑聲、誤會與重新開口的時刻。只剩最後一頁。\n\n「原來你在這裡。」\n\n你轉過身。\n\n這一次，夕陽沒有遮住對方的臉。')
    n['scene']=scene.split('。')[0].split('；')[0]
    if id=='B02':lines += ['- D：視情境而定，我想先了解更多。']
    if id in ['B02','B05']:n['multi']=True
    for j,l in enumerate([l for l in lines if l.startswith('- ')]):
        a=l[2:];a=re.sub(r'^[A-D]：','',a)
        txt,_,out=a.partition('→')
        op={'id':chr(65+j),'text':txt.strip(),'result':out.strip(),'background':bgs[id],'emotion':'neutral'}
        score=re.search(r'（(自身|理想) ([FGTICBRP]) \+1([^）]*)）',out)
        if score:
            op['profile']='self' if score[1]=='自身' else 'ideal';op['pole']=score[2]; op['result']=out[:score.start()].strip()
            meta=score[3]
            match=re.search(r'場景：([^；]+)',meta)
            if match:op['background']=branchbg(match[1],bgs[id])
            match=re.search(r'情緒：([^；]+)',meta)
            if match:op['emotion']=emo(match[1])
            if id=='S02':op['field']='relationship';op['value']=['dating','slow'][j]
        elif id in bfields:
            op['field']=bfields[id][0];op['value']=bfields[id][1][j]
            if id in fallback:op['result']=fallback[id][j]
            if id=='P00':op['result']=body.split('結果：',1)[1].split('製作備註')[0].strip().replace('> ','')
        n['options'].append(op)
    end=re.search(r'章末：(.+)',body)
    if end:
        n['chapterEnd']=end[1]
    nodes.append(n)
    if id=='S07':n['conditionalIntro']={'field':'relationship','value':'slow','text':'幾個星期過去了。你們依然一起上課、聊天，比上次更了解彼此。後來，在雙方再次確認心意後，你們決定開始交往。'}
    if id=='S10':n['conditionalIntro']={'field':'relationMood','value':'reflect','text':'你們留了一些時間給彼此，之後同意再坐下來談。你們還沒有決定關係的下一步，先從「如果我們繼續相處」的可能性開始。'}
    if id=='B03b':n['text'].insert(0,'一週後，21:48。這次是你自己的朋友傳來訊息：「最近感情上有點問題，想找人聊聊。」你們原本約好十點通話，朋友的情況並不緊急。')
    if id=='B05':n['text'].insert(0,'你們在便利商店旁滑手機，看到一則關於感情界線的討論。')
    if id=='B03a':n['text'].append('你們約定，無論如何，都可以把彼此在意的事情說出來。')
    if id=='B05':n['multi']=True
    if id=='I14':n['text']=[x.replace('你們依照 B01 的共識回應，沒有擅自公開。','你們照之前約好的方式回應朋友。') for x in n['text']]
    if id=='I19':n['options'][0]['result']='兩人前往小展演，等夜幕降臨，街上亮起了暖色燈光。'
assert len(nodes)==50,len(nodes)
scored=[n for n in nodes if n['options'] and 'pole' in n['options'][0]]
assert len(scored)==40,len(scored)
for prefix in ['S','I']:
    assert sorted(n['id'] for n in scored if n['id'].startswith(prefix))==[f'{prefix}{j:02}' for j in range(1,21)]
    for n in scored:
        if n['id'].startswith(prefix):assert {o['pole'] for o in n['options']}==set(['FG','TI','CB','RP'][(int(n['id'][1:])-1)//5]),n['id']
Path('quiz/data/story.json').write_text(json.dumps({'chapters':chapters,'nodes':nodes,'endings':endings,'epilogue':epilogue,'locations':locs},ensure_ascii=False,indent=2))
print(len(nodes),len(scored),list(endings.keys()))
