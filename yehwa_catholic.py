# 12-15 주인님: "홈페이지와 블로그에 카톨릭신자 이야기와 카톨릭 성자, 성직자를 내세우는 예화는 빼주고, 넣지 않도록 해줘"
#  - yehwa_catholic_removed.json : 뺀 예화 제목(가톨릭 성직자·수도자·성인·신자를 내세운 것). 홈페이지(yehwa_site.py)·블로그(blogger.py)·내보내기(export.py)가 다시 넣지 않는다.
#    뺀 원문은 _round/evidence/yehwa_no_catholic_20261215/removed.jsonl 에 보관(되돌릴 수 있음).
#  - yehwa_catholic_reviewed.json : 가톨릭 낱말이 들어 있지만 사람이 읽고 남기기로 한 예화 제목(신랑과 신부·성공회·정교회·루터와 교황 등).
#  - CATH_RX : 새 예화 검사용 낱말. 걸리면 묶음_검사.py 는 실패, blogger.py 는 검토 목록에 없는 새 예화를 올리지 않고 미룬다.
import os, re, json
D = os.path.dirname(os.path.abspath(__file__))
def nt(t): return re.sub(r'[^가-힣a-zA-Z0-9]', '', t or '')
def _titles(name):
    p = os.path.join(D, name)
    return {nt(t) for t in json.load(open(p, encoding='utf-8'))} if os.path.exists(p) else set()
GONE = _titles('yehwa_catholic_removed.json')
REVIEWED = _titles('yehwa_catholic_reviewed.json')
def drop_gone(items): return [x for x in items if nt(x.get('title')) not in GONE]
CATH_RX = re.compile(
    r'천주교|[가카]톨릭|교황|추기경|몬시뇰|수녀|성녀|묵주|고해\s?성사|신부님|(?<![가-힣])(?!신랑)[가-힣]{2,6}\s신부(?=[는가의를와에께,.\s)]|$)'
    r'|수도회|예수회|수도사|수도자|시성(?:되|하|식|을 받|된|했)|(?<![가-힣])복자(?:로|품)|수호성인'
    r'|(?<![가-힣])성\s?(?:프란[체치]스코|프랜[치시]스|니콜라스?|발렌타인|패트릭|요셉|베네딕[트토]|도미니[크코]|이냐시오|테레사|데레사)'
    r'|아시시|이태석|김수환|콜베|다미안|다미엔|나우웬|테레사 수녀|마더 테레사|로욜라|하비에르|돈 보스코|미리엘'
    r'|미사(?:를|에|가)\s?(?:드리|드렸|올리|참석|드린)|성당에\s?(?:다니|나가)')
def markers(text): return sorted({m.group(0) for m in CATH_RX.finditer(text or '')})
def needs_review(x):   # 새 예화: 가톨릭 낱말이 있고 아직 사람이 읽고 남기기로 하지 않은 것
    return bool(markers((x.get('title') or '') + '\n' + (x.get('body') or ''))) and nt(x.get('title')) not in REVIEWED
