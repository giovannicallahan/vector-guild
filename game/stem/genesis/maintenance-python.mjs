// Trusted, fixed CPython comparisons for the local maintenance models.
// Incoming settings are data only. The app verifies the full record separately.
export default String.raw`
def run(p, lesson):
    invalid = ("No trial", "Invalid settings", "Choose a valid equipment configuration.")
    if type(p) is not dict or len(p) > 6 or type(lesson) is not str or len(lesson) != 7:
        return invalid
    for key, value in p.items():
        if type(key) is not str or len(key) > 12:
            return invalid
        if type(value) is str and len(value) <= 24:
            continue
        if type(value) is bool or (type(value) is int and 0 <= value <= 4095):
            continue
        return invalid

    def number(key, high, low=0):
        x = p.get(key)
        return type(x) is int and low <= x <= high

    def error(exc):
        return type(exc).__name__ + ": " + str(exc)

    if lesson == "C05-T01":
        if not (number("sample", 6, 1) and number("convert", 3) and number("divide", 3)):
            return invalid
        tags = ["2", "0", "?", str(p["sample"])]
        doses, log = [], []
        for field in tags:
            try:
                divisor = int(field)
            except ValueError as exc:
                caught = p["convert"] & 1
                log.append("int · " + error(exc))
            else:
                try:
                    doses.append(15 // divisor)
                    continue
                except ZeroDivisionError as exc:
                    caught = p["divide"] & 2
                    log.append("// · " + error(exc))
            if not caught:
                log[-1] += " (stopped)"
                break
        return (f"Tags {tags}", f"Doses {doses} · {sum(doses)} mL", " · ".join(log))

    if lesson == "C05-T02":
        if not (number("tray", 3) and number("field", 1) and type(p.get("cast")) is bool
                and all(p.get(k) in ("module", "member") for k in ("bind", "call"))):
            return invalid
        rows = [("Fern", "17"), ("Sage", "24"), ("Mint", "25"), ("Pea", "12")]
        row = rows[p["tray"]]
        def cell():
            x = row[p["field"]]
            return int(x) if p["cast"] else x
        # Separate scopes reproduce the name lookup before argument conversion.
        def alias():
            import math as m
            return m.isqrt(cell()) if p["call"] == "module" else isqrt(cell())
        def member():
            from math import isqrt
            return isqrt(cell()) if p["call"] == "member" else m.isqrt(cell())
        source = f"First tray · {row}"
        try:
            side = alias() if p["bind"] == "module" else member()
        except (NameError, ValueError, TypeError) as exc:
            why = "Check the imported name." if isinstance(exc, NameError) else "Check the cell and its type."
            return (source, error(exc), why)
        return (source, f"{side} × {side} · {int(row[1])-side*side} spare", "isqrt fits the largest whole square.")

    if lesson == "C05-T03":
        if not all(number(k, 12) for k in ("a", "b", "ea", "eb")):
            return invalid
        routines = {"old": lambda n: n, "fixed": lambda n: 8,
                    "min": lambda n: min(n, 8), "branch": lambda n: 8 if n > 8 else n}
        feed = routines.get(p.get("patch"))
        if feed is None:
            return invalid
        cards = [(p["a"], p["ea"]), (p["b"], p["eb"])]
        failures = []
        for label, fn in (("Old", routines["old"]), ("New", feed)):
            for n, expected in cards:
                got = fn(n)
                try:
                    assert got == expected, f"{n} gave {got}, expected {expected}"
                except AssertionError as exc:
                    failures.append(label + " · " + error(exc))
        passed = sum(feed(n) == min(n, 8) for n in range(13))
        return (f"Orders and expectations {cards}", f"Repair · {passed}/13 within spec",
                failures[0] if failures else "Both routines pass both cards. They reveal no difference.")

    if lesson == "C05-CAP":
        recipe = p.get("recipe")
        if type(recipe) is not str or len(recipe) > 6 or any(k not in "GFLPIB" for k in recipe):
            return invalid
        def latest(row):
            x = row.copy()
            for step in recipe:
                if step == "G":
                    if not x:
                        return None
                elif step in "FL":
                    x = x[0 if step == "F" else -1]
                elif step == "P":
                    try:
                        x = x.pop()
                    except IndexError:
                        return None
                elif step == "B":
                    try:
                        x = int(x)
                    except ValueError:
                        return "bad"
                else:
                    x = int(x)
            return x
        logs = [[], ["7", "0"], ["?"], ["5"], ["?", "14"], ["1", "?"]]
        results, faults = [], []
        for row in logs:
            try:
                results.append(latest(row))
            except (IndexError, TypeError, ValueError, AttributeError) as exc:
                results.append(type(exc).__name__)
                faults.append(error(exc))
        matches = sum(x == y for x, y in zip(results, [None, 0, "bad", 5, 14, "bad"]))
        return (f"Logs {logs}", str(results), f"{matches}/6 match · " +
                (faults[0] if faults else "None, zero and bad text are separate outcomes."))

    if lesson == "C06-T01":
        moves = p.get("moves")
        if type(moves) is not str or len(moves) % 2:
            return invalid
        class Cart:
            def __init__(self, tag):
                self.tag, self.x = tag, 0
        seed = Cart(1)
        panels = {"a": seed, "b": seed}
        total, shared = 1, False
        for key, op in zip(moves[::2], moves[1::2]):
            if key not in panels or op not in "0123456789rn":
                return invalid
            if op == "n":
                total += 1
                panels[key] = Cart(total)
            elif op == "r":
                panels[key] = panels["b" if key == "a" else "a"]
            else:
                panels[key].x = int(op)
                if panels["a"] is panels["b"] is seed and seed.x == 9:
                    shared = True
        a, b = panels["a"], panels["b"]
        return (f"One seed cart · {len(moves)//2} commands", f"A → cart {a.tag} at {a.x} · B → cart {b.tag} at {b.x}",
                f"a is b → {a is b} · shared arrival at 9 → {shared}")

    if lesson == "C06-T02":
        if not (number("split", 3, 1) and type(p.get("strict")) is bool and p.get("handoff") in ("keep", "restart", "skip")):
            return invalid
        def stream():
            yield from (3, 0, 4)
        g, saved, calls = stream(), [], 0
        for count in (p["split"], 4):
            if count == 4 and p["handoff"] != "keep":
                g = stream()
                if p["handoff"] == "skip":
                    for _ in range(p["split"]):
                        next(g, None)
                        calls += 1
            for _ in range(count):
                x = next(g, None)
                calls += 1
                if (x is None if p["strict"] else not x):
                    return (f"3, 0, 4 · handover after {p['split']}", str(saved),
                            f"{calls} requests · " + ("None means exhausted." if x is None else "Stopped on a real zero."))
                saved.append(x)

    if lesson == "C06-T03":
        if not (number("quiet", 4) and number("busy", 4)):
            return invalid
        times = []
        for scans, tokens in ((8, p["quiet"]), (16, p["busy"])):
            scan_ms = scans * (1 - tokens / 8)
            draw_ms = 3 * 4 * (1 - (4 - tokens) / 8)
            times.append(scan_ms + draw_ms)
        return ("Synthetic · 8 or 16 scans, 3 draws", f"Calm {times[0]:g} ms · storm {times[1]:g} ms",
                "Drawing starts at 12 ms. Only the scan workload doubles.")

    if lesson == "C06-CAP":
        order = p.get("order")
        limits = {"fast": (24, 12), "light": (48, 0), "balanced": (36, 6)}.get(p.get("plan"))
        if not limits or not number("mask", 4095) or type(order) is not str or "".join(sorted(order)) != "ABCDEFGHIJKL":
            return invalid
        cache, made = {}, 0
        def produce(i):
            nonlocal made
            made += 1
            return i
        for i in range(1, 13):
            payload = produce(i)
            if p["mask"] & (1 << (i - 1)):
                cache[i] = payload
        def replay():
            for key in order:
                i = ord(key) - 64
                yield cache[i] if i in cache else produce(i)
        wrong, total = None, 0
        for index, value in enumerate(replay(), 1):
            total += value
            if index != value and wrong is None:
                wrong = index
        check = f"first mismatch at {wrong}" if wrong else "exact order"
        return (f"Limits · {limits[0]} ms · {limits[1]} retained", f"{2*made} ms · {len(cache)} retained",
                f"Sum {total} · {check}. Production costs 2 ms per item.")
    return invalid
`;
