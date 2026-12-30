// Trusted Python for the selected trial only. The caller verifies the closed
// set of choices before decoding JSON in a fresh interpreter.
export default String.raw`
def run(p, lesson):
    def report(inputs, result, detail):
        return "First trial · " + inputs, result, detail

    def pairs(rows):
        return " · ".join(f"{k} {x}" for k, x in rows)

    def average(total, n):
        mean = total / n
        shown = f"= {int(mean)}" if mean.is_integer() else f"≈ {mean:.2f}"
        return f"Mean · {total} / {n} {shown}"

    if lesson == "C03-T01":
        log = ([4, 2, 6], [7, 0, 8, 3], [6, 6], [9, 3, 0, 7, 4])[p["feed"]]
        inputs = f"{log} + {p['sample']}"
        if p["save"] == "early":
            old = log[-1]
        log.append(p["sample"])
        if p["save"] != "early":
            old = log[-2] if p["save"] == "previous" else log[-1]
        index = {"fixed": 2, "first": 0, "tail": -1, "length": len(log) - 1}[p["index"]]
        live = log[index]
        pos = range(len(log))[index]
        return report(inputs, f"Saved {old} · position {pos} reads {live}",
                      f"After append, log = {log}. The dashboard read log[{index}].")

    if lesson == "C03-T02":
        names = "ABC"
        i = names.index(p["missing"])
        d = {names[i-1]: 0, names[(i+1) % 3]: p["reading"]}
        inputs, before = "Stored " + pairs(d.items()), len(d)
        requests, shown = [], []
        for k in names:
            if p["lookup"] == "set":
                x = d.setdefault(k, 0)
            elif p["lookup"] == "get":
                x = d.get(k, 0)
            else:
                x = d[k] if k in d else 0
            shown.append((k, x))
            test = p["test"]
            if ((test == "falsy" and not x) or (test == "present" and k in d)
                    or (test == "absent" and k not in d) or (test == "none" and d.get(k) is None)):
                requests.append(k)
        called = ", ".join(requests) or "none"
        return report(inputs, f"Request {called} · keys {before} → {len(d)}",
                      f"Display {pairs(shown)}. Stored keys after lookup · {', '.join(sorted(d))}.")

    if lesson == "C03-T03":
        rows = [p["a"], p["b"], p["c"]]
        items = rows
        if p["feed"] == "unique":
            items = list(dict.fromkeys(rows))
        elif p["feed"] == "back":
            items = rows[::-1]
        total = n = 0
        for x in items:
            total += x
            if p["count"] == "truth":
                n += int(bool(x))
            elif p["count"] == "each":
                n += 1
        if p["count"] == "length":
            n = len(items)
        try:
            result = average(total, n)
        except ZeroDivisionError as error:
            return report(str(rows), f"{type(error).__name__}: {error}",
                          "Line 6 · total / n. Every measured zero was skipped, leaving n at zero.")
        return report(str(rows), result, f"The loop visited {items}. It counted {n} of {len(rows)} trays.")

    if lesson == "C03-CAP":
        first, last = (8, 4) if p["flip"] else (4, 8)
        feed = [("A", first), ("B", p["b"]), ("C", p["c"]), ("D", p["d"]), ("A", last)]

        def keep(x):
            if p["keep"] == "truth":
                return bool(x)
            if p["keep"] == "nonzero":
                return x != 0
            if p["keep"] == "integer":
                return isinstance(x, int)
            return x is not None

        d = {}
        for k, x in (reversed(feed) if p["write"] == "back" else feed):
            if p["when"] == "before" and not keep(x):
                continue
            if p["write"] == "latest":
                d[k] = x
            else:
                d.setdefault(k, x)
        kept = [x for x in d.values() if p["when"] == "before" or keep(x)]
        try:
            result = average(sum(kept), len(kept))
        except TypeError as error:
            line = 6 if p["when"] == "before" else 5
            return report(pairs(feed), f"{type(error).__name__}: {error}",
                          f"Line {line} · sum(kept). None passed the nonzero test and cannot be added.")
        return report(pairs(feed), result, f"After updates · {pairs(d.items())}. Values in the mean · {kept}.")

    if lesson == "C04-T01":
        signal, dark = p["signal"], p["dark"]

        def read(a, b):
            v = a - b if p["op"] == "minus" else a + b
            if p["sign"] == "abs":
                return abs(v)
            return -v if p["sign"] == "negate" else v

        args = (signal, dark) if p["order"] == "signal" else (dark, signal)
        count = read(*args)
        return report(f"Signal {signal} · dark {dark}", f"Detector {count} · target {signal - dark}",
                      f"read{args} bound a to {args[0]} and b to {args[1]}.")

    if lesson == "C04-T02":
        from io import StringIO
        console = StringIO()

        def expose(raw, dark):
            v = raw - dark
            if p["log"]:
                print(v, file=console)
            if p["exit"] == "print":
                return print(v, file=console)
            if p["exit"] == "value":
                return v
            if p["exit"] == "body":
                return raw - dark
            if p["exit"] == "fixed":
                return 6
            # The remaining version falls through, just like the displayed function.

        raw, dark = p["raw"], p["dark"]
        ticks = expose(raw, dark)
        lines = console.getvalue().splitlines()
        printed = ", ".join(lines) or "quiet"
        exposure = "shutter idle" if ticks is None else f"{ticks} ticks"
        return report(f"Signal {raw} · dark {dark}", f"Console {printed} · caller {ticks} · {exposure}",
                      f"Exposure needed · {raw - dark} ticks. Console writes · {len(lines)}.")

    if lesson == "C04-T03":
        raw, bias = p["raw"], p["bias"]

        def trim(x):
            x -= bias
            return x

        ref = raw
        if p["dest"] == "raw":
            raw = trim(raw)
            a = raw
        else:
            a = trim(raw)
        arg = {"a": a, "raw": raw, "ref": ref}[p["source"]]
        b = trim(arg)
        return report(f"Original {ref} · trim {bias}", f"Outer raw {raw} · A {a} · B {b}",
                      f"The calls received {ref} then {arg}. Each call had its own local x.")

    if lesson == "C04-CAP":
        def fix(raw, dark, gain):
            if p["factor"] == "fixed":
                gain = 2
            if p["formula"] == "loose":
                return raw - dark * gain
            if p["formula"] == "raw":
                return raw * gain - dark
            if p["formula"] == "group":
                return (raw - dark) * gain
            return raw * gain - dark * gain

        left = p["rawA"], p["darkA"], p["gainA"]
        right = p["rawB"], p["darkB"], p["gainB"]
        dark = p["darkA"] if p["right"] == "shared" else p["darkB"]
        a = fix(*left)
        b = fix(p["rawB"], dark, p["gainB"])
        return report(f"A {left} · B {right}", f"A → {a} · B → {b}",
                      f"Reference counts passed to fix · A {p['darkA']} and B {dark}. "
                      + ("Both used gain 2." if p["factor"] == "fixed" else "Each used its own gain."))

    raise ValueError("Unknown instrument lesson")
`;
