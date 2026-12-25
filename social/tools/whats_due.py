"""Is today an important day? Usage: python3 social/tools/whats_due.py [YYYY-MM-DD] [days ahead, default 10]"""
import json, os, sys, datetime as D
IST=D.timezone(D.timedelta(hours=5,minutes=30))
t=D.date.fromisoformat(sys.argv[1]) if len(sys.argv)>1 else D.datetime.now(IST).date()
n=int(sys.argv[2]) if len(sys.argv)>2 else 10
C=json.load(open(os.path.join(os.path.dirname(__file__),'..','calendar.json')))
last=max(x['date'] for x in C)
def show(x):
    y=f" [{x['years']} years]" if x['years'] else ''
    flag='' if x['date_status'].startswith('पक्की') else f"  !! date: {x['date_status']}"
    print(f"  {x['date']} {'*'*x['stars']:3} {x['title']}{y} | {x['format']}{flag}\n      {x['line']}\n      {x['page']}")
print(f'TODAY {t}'); a=[x for x in C if x['date']==t.isoformat()]
[show(x) for x in a] or print('  nothing in the calendar')
print('START PREPARING (prepare date reached, day not yet here)')
b=[x for x in C if x['prepare']<=t.isoformat()<x['date']]
[show(x) for x in b] or print('  nothing')
print(f'NEXT {n} DAYS'); e=(t+D.timedelta(days=n)).isoformat()
[show(x) for x in C if t.isoformat()<x['date']<=e and x not in b]
if (D.date.fromisoformat(last)-t).days<45: print('\nCALENDAR ENDS SOON: add next year to build_calendar.py and the sheet.')
