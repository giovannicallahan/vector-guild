// One message, one disposable interpreter. Learner text is data until a
// positive AST check permits only bounded, straight-line Python.
import {loadPyodide} from './vendor/pyodide.mjs';
const runner = String.raw`
import ast, json, math, sys

class LabLimit(Exception):
    """A controller rule, separate from an exception raised by Python."""

def digits(value):
    return type(value) is str and 1 <= len(value) <= 48 and value.isascii() and value.isdigit()

def calculate(kind, source, readings):
    if len(source) > 2048 or len(source.splitlines()) > 48:
        raise LabLimit("Keep this controller within 48 lines and 2,048 characters.")
    tree = ast.parse(source, filename="controller")
    if sum(1 for _ in ast.walk(tree)) > 256:
        raise LabLimit("Simplify your expression. This lab has a 256-node limit.")
    def limited_round(value, places=0):
        if type(places) is not int or abs(places) > 12:
            raise LabLimit("Choose between −12 and 12 decimal places.")
        return round(value, places)
    methods = {"int": int}
    if kind == "allocation":
        methods.update(float=float, abs=abs, min=min, max=max, round=limited_round)
    def bounded(n):
        if kind in ("sensor", "audit") and type(n) is str:
            if len(n) > 48 or not n.isascii() or not n.isprintable():
                raise LabLimit("Keep text to 48 printable ASCII characters.")
            return n
        if type(n) not in (int, float) or not -1e12 <= n <= 1e12 or not math.isfinite(n):
            raise LabLimit("Use a finite number between −10¹² and 10¹².")
        return n
    # Check size BEFORE multiplication or joining, even for nested expressions.
    # Never apply Python's percent formatting to a learner-supplied string.
    def combine(a, op, b):
        if op == "Mult":
            text, count = (a, b) if type(a) is str else (b, a)
            if type(text) is str and type(count) is int and len(text) * count > 48:
                raise LabLimit("Repeating this text would exceed 48 characters.")
            return bounded(a * b)
        if op == "Add":
            if type(a) is str and type(b) is str and len(a) + len(b) > 48:
                raise LabLimit("Joining these pieces would exceed 48 characters.")
            return bounded(a + b)
        if type(a) is str:
            raise LabLimit("Use % only to find the remainder of two numbers.")
        return bounded(a % b)
    def expression(node):
        if isinstance(node, ast.Name) and node.id.isascii() and not node.id.startswith("_") and node.id not in (*methods, "print"):
            return node
        if isinstance(node, ast.Constant):
            bounded(node.value)
            return node
        if isinstance(node, ast.BinOp) and isinstance(node.op, (ast.Add, ast.Sub, ast.Mult, ast.Div, ast.FloorDiv, ast.Mod)):
            node.left, node.right = expression(node.left), expression(node.right)
            if kind in ("sensor", "audit") and isinstance(node.op, (ast.Add, ast.Mult, ast.Mod)):
                args = [node.left, ast.Constant(type(node.op).__name__), node.right]
                return ast.copy_location(ast.Call(ast.Name("_combine", ast.Load()), args, []), node)
        elif isinstance(node, ast.UnaryOp) and isinstance(node.op, (ast.USub, ast.UAdd)):
            node.operand = expression(node.operand)
        elif isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id in methods and not node.keywords and 1 <= len(node.args) <= (8 if kind == "allocation" else 1):
            node.args = [expression(arg) for arg in node.args]
        else:
            raise LabLimit("Use names, numbers and arithmetic here. Imports, attributes and other calls are unavailable.")
        return ast.copy_location(ast.Call(ast.Name("_limit", ast.Load()), [node], []), node)
    arity = 2 if kind in ("snapshot", "audit") else 1
    for index, line in enumerate(tree.body):
        if kind != "allocation" and isinstance(line, ast.AugAssign) and isinstance(line.target, ast.Name):
            # Only immutable scalars are available. Reuse the same operation guards.
            old = ast.copy_location(ast.Name(line.target.id, ast.Load()), line.target)
            line = ast.copy_location(ast.Assign([line.target], ast.BinOp(old, line.op, line.value)), line)
            tree.body[index] = line
        if isinstance(line, ast.Assign) and len(line.targets) == 1 and isinstance(line.targets[0], ast.Name):
            expression(line.targets[0])
            line.value = expression(line.value)
        elif isinstance(line, ast.Expr) and isinstance(line.value, ast.Call) and isinstance(line.value.func, ast.Name) and line.value.func.id == "print" and len(line.value.args) == arity and not line.value.keywords:
            line.value.args = [expression(arg) for arg in line.value.args]
        elif kind == "allocation":
            raise LabLimit("This lab supports numeric assignments and print(value). Keep one expression per step.")
        else:
            form = "print(first, second)" if arity == 2 else "print(value)"
            raise LabLimit(f"This lab supports simple assignments and one {form} call.")
    code = compile(ast.fix_missing_locations(tree), "controller", "exec", dont_inherit=True)
    names = {"allocation": ("water", "beds"), "sensor": ("raw", "beds"), "snapshot": ("shoots", "new")}.get(kind)
    results = []
    for pair in readings:
        out = []
        def emit(*values):
            if out:
                raise LabLimit("Print just one number per run." if kind == "allocation" else "Use print once per run.")
            if kind in ("share", "audit"):
                if kind == "audit" and type(values[0]) is not int:
                    raise LabLimit("Keep the original reading as a whole number in saved.")
                if type(values[-1]) not in (int, float):
                    raise LabLimit("Set share to a number.")
                out.append(tuple(map(bounded, values)))
            elif kind == "snapshot":
                if any(type(v) is not int for v in values):
                    raise LabLimit("Print two whole numbers, separated by a comma.")
                out.append(values)
            elif kind == "sensor":
                if type(values[0]) is not int and not digits(values[0]):
                    raise LabLimit("Print a whole number or text containing 1 to 48 digits.")
                out.append(values[0])
            else:
                out.append(bounded(values[0]))
        env = {"__builtins__": {}, "_limit": bounded, "_combine": combine, "print": emit, **methods}
        if kind in ("share", "audit"):
            # Bind only the case's plain input names. Keep private helpers
            # and the interpreter's built-ins out of the reading namespace.
            for key, value in pair.items():
                if not (key.isascii() and key.isalpha() and key.islower()) or key in env:
                    raise LabLimit("Check the input name.")
                env[key] = bounded(value)
        else:
            env.update(zip(names, map(bounded, pair), strict=True))
        exec(code, env)
        if not out:
            if kind == "allocation":
                raise LabLimit("Print the number of liters for one bed.")
            raise LabLimit("Use print to show both counts." if arity == 2 else "Use print to show your result.")
        if kind == "allocation" and out[0] < 0:
            raise LabLimit("A dose cannot be negative.")
        results.append(out[0])
    return results

def explain(err):
    if isinstance(err, SyntaxError):
        return f"Line {err.lineno} · {err.msg}. Check the expression and parentheses."
    line = ""
    trace = err.__traceback__
    while trace:
        if trace.tb_frame.f_code.co_filename == "controller":
            line = f"Line {trace.tb_lineno} · "
        trace = trace.tb_next
    if isinstance(err, NameError):
        return line + f"'{err.name}' is not defined. Check the spelling or assign a value first."
    if isinstance(err, ZeroDivisionError):
        return line + "Division by zero. Check the value you are dividing by."
    if isinstance(err, TypeError):
        if _kind in ("sensor", "audit") and "str" in str(err):
            return line + "This operation cannot combine those values. Check which is text and which is a number."
        return line + "Check the type and number of values you gave this operation."
    if isinstance(err, ValueError) and "int()" in str(err):
        return line + "Python could not read this as a whole number. Check the characters in the text."
    if isinstance(err, RecursionError):
        return "Break the expression into shorter steps."
    return line + str(err)[:160]

try:
    key = "doses" if _kind == "allocation" else "results"
    answer = {key: calculate(_kind, _source, json.loads(_inputs)), "engine": sys.version.split()[0]}
except LabLimit as err:
    answer = {"error": str(err)}
except (SyntaxError, TypeError, ValueError, ArithmeticError, NameError, RecursionError) as err:
    answer = {"error": explain(err), "original": f"{type(err).__name__}: {err}"[:256]}
json.dumps(answer, allow_nan=False)
`;
self.onmessage=async ({data})=>{
  self.onmessage=null;
  try{
    const py=await loadPyodide({
      indexURL:new URL('./vendor/',import.meta.url).href, jsglobals:Object.create(null),
      fullStdLib:false, stdout:()=>{}, stderr:()=>{}, packages:[]
    });
    py.globals.set('_kind',data.kind??'allocation');
    py.globals.set('_source',data.source);
    py.globals.set('_inputs',JSON.stringify(data.inputs));
    self.postMessage({ready:true});
    self.postMessage(JSON.parse(py.runPython(runner)));
  }catch{
    self.postMessage({runtimeFailure:true,error:'Local Python could not start safely. The visual controller is still available.'});
  }
};
