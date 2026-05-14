import re


def find_matching(text, start, open_char, close_char):
    depth = 0
    i = start
    in_single = False
    in_double = False
    in_template = False
    escape = False
    while i < len(text):
        c = text[i]
        if escape:
            escape = False
        elif c == "\\":
            escape = True
        elif in_single:
            if c == "'":
                in_single = False
        elif in_double:
            if c == '"':
                in_double = False
        elif in_template:
            if c == '`':
                in_template = False
        elif c == "'":
            in_single = True
        elif c == '"':
            in_double = True
        elif c == '`':
            in_template = True
        elif c == open_char:
            depth += 1
        elif c == close_char:
            depth -= 1
            if depth == 0:
                return i
        i += 1
    return -1


def split_props(obj_text):
    props = []
    current = ''
    depth = 0
    in_single = False
    in_double = False
    in_template = False
    escape = False
    for c in obj_text:
        if escape:
            current += c
            escape = False
            continue
        if c == "\\":
            current += c
            escape = True
            continue
        if in_single:
            current += c
            if c == "'":
                in_single = False
            continue
        if in_double:
            current += c
            if c == '"':
                in_double = False
            continue
        if in_template:
            current += c
            if c == '`':
                in_template = False
            continue
        if c == "'":
            current += c
            in_single = True
            continue
        if c == '"':
            current += c
            in_double = True
            continue
        if c == '`':
            current += c
            in_template = True
            continue
        if c in '{[(':
            depth += 1
        elif c in '}])':
            depth -= 1
        if c == ',' and depth == 0:
            props.append(current.strip())
            current = ''
        else:
            current += c
    if current.strip():
        props.append(current.strip())
    return props


def parse_prop(prop_text):
    if ':' not in prop_text:
        return prop_text.strip(), None
    name, value = prop_text.split(':', 1)
    return name.strip(), value.strip()


def is_string_literal(value):
    return (value.startswith('"') and value.endswith('"')) or (value.startswith("'") and value.endswith("'"))


def is_boolean_literal(value):
    return value in ('true', 'false')


def convert_tag(tag_text):
    tag_text = tag_text.strip()
    if tag_text.startswith('"') or tag_text.startswith("'"):
        return tag_text[1:-1]
    return tag_text


def convert_value(value):
    value = value.strip()
    if value.startswith('jsx(') or value.startswith('jsxs('):
        return convert_jsx_call(value)
    if value.startswith('[') and value.endswith(']'):
        return convert_array(value[1:-1])
    if is_string_literal(value):
        return value[1:-1]
    if is_boolean_literal(value):
        return '{' + value + '}'
    return '{' + value + '}'


def convert_array(array_text):
    elements = []
    current = ''
    depth = 0
    in_single = False
    in_double = False
    in_template = False
    escape = False
    for c in array_text:
        if escape:
            current += c
            escape = False
            continue
        if c == "\\":
            current += c
            escape = True
            continue
        if in_single:
            current += c
            if c == "'":
                in_single = False
            continue
        if in_double:
            current += c
            if c == '"':
                in_double = False
            continue
        if in_template:
            current += c
            if c == '`':
                in_template = False
            continue
        if c == "'":
            current += c
            in_single = True
            continue
        if c == '"':
            current += c
            in_double = True
            continue
        if c == '`':
            current += c
            in_template = True
            continue
        if c in '{[(':
            depth += 1
        elif c in '}])':
            depth -= 1
        if c == ',' and depth == 0:
            if current.strip():
                elements.append(current.strip())
            current = ''
        else:
            current += c
    if current.strip():
        elements.append(current.strip())
    results = []
    for element in elements:
        if element.startswith('jsx(') or element.startswith('jsxs('):
            results.append(convert_jsx_call(element))
        elif is_string_literal(element):
            results.append(element[1:-1])
        else:
            results.append('{' + element + '}')
    return ''.join(results)


def convert_children(children_value):
    children_value = children_value.strip()
    if children_value.startswith('[') and children_value.endswith(']'):
        return convert_array(children_value[1:-1])
    if children_value.startswith('jsx(') or children_value.startswith('jsxs('):
        return convert_jsx_call(children_value)
    if children_value.startswith('"') or children_value.startswith("'"):
        return children_value[1:-1]
    return '{' + children_value + '}'


def build_attributes(props):
    attr_parts = []
    for name, value in props.items():
        if name == 'children' or name == 'key':
            continue
        if value is None:
            attr_parts.append(name)
            continue
        if is_string_literal(value):
            attr_parts.append(f'{name}={value}')
        elif is_boolean_literal(value):
            if value == 'true':
                attr_parts.append(name)
            else:
                attr_parts.append(f'{name}={{{value}}}')
        else:
            attr_parts.append(f'{name}={{{value}}}')
    return ' '.join(attr_parts)


def convert_jsx_call(call_text):
    prefix = 'jsx(' if call_text.startswith('jsx(') else 'jsxs('
    if not call_text.endswith(')'):
        # attempt find matching closing paren
        return call_text
    inner = call_text[len(prefix):-1].strip()
    comma = None
    depth = 0
    in_single = False
    in_double = False
    in_template = False
    escape = False
    for i, c in enumerate(inner):
        if escape:
            escape = False
            continue
        if c == "\\":
            escape = True
            continue
        if in_single:
            if c == "'":
                in_single = False
            continue
        if in_double:
            if c == '"':
                in_double = False
            continue
        if in_template:
            if c == '`':
                in_template = False
            continue
        if c == "'":
            in_single = True
            continue
        if c == '"':
            in_double = True
            continue
        if c == '`':
            in_template = True
            continue
        if c in '([{':
            depth += 1
        elif c in ')]}':
            depth -= 1
        if c == ',' and depth == 0:
            comma = i
            break
    if comma is None:
        return call_text
    tag = inner[:comma].strip()
    props_text = inner[comma+1:].strip()
    if props_text.startswith('{') and props_text.endswith('}'):
        props_text = props_text[1:-1].strip()
    prop_entries = split_props(props_text)
    props = {}
    for entry in prop_entries:
        if not entry:
            continue
        name, value = parse_prop(entry)
        if value is None:
            props[name] = None
        else:
            props[name] = value.strip()
    children = props.get('children')
    attrs = build_attributes(props)
    tag_name = convert_tag(tag)
    if tag_name == 'Fragment':
        open_tag = '<>'
        close_tag = '</>'
    else:
        open_tag = f'<{tag_name}' + (f' {attrs}' if attrs else '') + '>'
        close_tag = f'</{tag_name}>'
    if children is None:
        if tag_name == 'Fragment':
            return '<></>'
        return open_tag[:-1] + ' />'
    child_content = convert_children(children)
    return f'{open_tag}{child_content}{close_tag}'


def transform_file(path):
    with open(path, 'r', encoding='utf-8') as f:
        code = f.read()

    changed = False
    pattern = re.compile(r'\b(jsxs|jsx)\(')
    i = 0
    result = ''
    while True:
        match = pattern.search(code, i)
        if not match:
            result += code[i:]
            break
        result += code[i:match.start()]
        start = match.start()
        func = match.group(1)
        end = find_matching(code, match.end()-1, '(', ')')
        if end == -1:
            result += code[match.start():]
            break
        call_text = code[match.start():end+1]
        converted = convert_jsx_call(call_text)
        if converted != call_text:
            changed = True
        result += converted
        i = end + 1

    if changed:
        with open(path, 'w', encoding='utf-8') as f:
            f.write(result)
    return changed


def main():
    import glob
    files = glob.glob('src/app/components/modules/*.jsx')
    converted = []
    for path in files:
        if transform_file(path):
            converted.append(path)
    print('Converted files:')
    for path in converted:
        print(path)


if __name__ == '__main__':
    main()
