// These are fixed functions, never source from a player or from storage.
export default String.raw`
def run(p, lesson):
    def compare(a,sign,b):
        return {'<': a<b, '<=': a<=b, '>': a>b, '>=': a>=b, '!=': a!=b}[sign]

    if lesson == 'C01-CAP':
        raw, trays = str(p['minutes']).zfill(2), p['trays']
        inputs = f'Raw {raw!r} · {trays} trays'
        time = int(raw) if p['decode']=='int' else raw
        saved = time
        try:
            time -= 2
        except TypeError as e:
            return inputs, f'TypeError: {e}', 'Subtracting the warm-up time requires numeric minutes.'
        if p['save']=='after': saved = time
        if p['save']=='restore': saved = time+2
        dose = time/trays if p['share']=='split' else time//trays if p['share']=='floor' else time
        return inputs, f'Saved {saved} · {dose:g} min each', f'{time - dose*trays:g} min left after all trays.'

    if lesson == 'C02-T01':
        wind, limit = p['wind'],p['limit']
        calls = []
        def query():
            calls.append(p['battery'])
            return p['power'] == int(p['battery']=='charged')
        first = compare(wind,p['op'],limit)
        signal = first and query() if p['join']=='and' else first or query()
        lamp = signal if p['lamp']=='normal' else not signal
        return f'Wind {wind} m/s · limit {limit}', f'Lamp {lamp} · {len(calls)} power calls', 'Python skipped the second test.' if not calls else calls[0]+'() was called.'

    if lesson == 'C02-T02':
        temp, limit = p['position'], p['threshold'] if p['edge']=='threshold' else 23
        pos = 4
        if compare(temp,p['op'],limit):
            pos += p['rise']
            branch = 'if'
        else:
            pos += p['fall']
            branch = 'else'
        return f'Air {temp} °C · comparison {limit} °C', f'Vent 4 → {pos}', f'The {branch} branch ran.'

    if lesson == 'C02-T03':
        a,b,g=p['start'],p['end'],p['gap']
        start={'start':a,'zero':0,'fixed':1,'late':a+g}[p['first']]
        stop={'end':b,'after':b+1,'wide':b+g,'guarded':b+g,'fixed':8}[p['stop']]
        step={'gap':g,'double':2,'single':1}[p['step']]
        frames=[t for t in range(start,stop,step) if p['stop']!='guarded' or t<=b]
        return f'range({start}, {stop}, {step})',f'Frames {frames}',f'{len(frames)} shutter calls.'

    if lesson == 'C02-CAP':
        x,goal,step=p['start'],p['goal'],p['stride']
        ticks=[x]
        while compare(x,p['guard'],goal) and len(ticks)<=12:
            x={'stride':x+step,'trim':x+min(step,goal-x),'cap':min(x+step,goal),'single':x+1,'hold':x}[p['advance']]
            ticks.append(x)
            if ticks[-1]==ticks[-2] or (x>goal and p['guard']=='!='):
                return f'Target {goal}',str(ticks),'Stopped by the test rig. The guard stays true.'
        meter=[{'tick':t,'left':goal-t,'stride':step}[p['proof']] for t in ticks]
        return f'Target {goal}',str(ticks),'Proof meter '+str(meter)

    if lesson == 'PROJECT':
        tape=p['tape']
        reads=x=y=d=0
        slots=tape[:p['limit']] if p['loop']=='slice' else (tape[i] for i in range(min(p['limit'],len(tape))))
        trace=[]
        for cmd in slots:
            if cmd=='·':
                if p['blank']=='stop': break
                continue
            reads += 1
            if cmd=='?':
                if p['unknown']=='break': break
                continue
            if cmd=='F':
                x += (0,1,0,-1)[d]
                y += (1,0,-1,0)[d]
            else:
                d = (d+(1 if cmd=='R' else -1))%4
            trace.append((x,y))
        return f'Route {tape}', f'{reads} reads · ({x}, {y})',f'Positions {trace} · heading {"NESW"[d]}'
    raise ValueError('Unknown workshop')
`;
