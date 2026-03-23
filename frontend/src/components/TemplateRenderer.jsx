import Classic   from './templates/Classic';
import Modern    from './templates/Modern';
import Minimal   from './templates/Minimal';
import Executive from './templates/Executive';
import Creative  from './templates/Creative';

const TEMPLATES = { classic: Classic, modern: Modern, minimal: Minimal, executive: Executive, creative: Creative };

export default function TemplateRenderer({ template = 'classic', data, customization }) {
  const Component = TEMPLATES[template] || Classic;
  return <Component data={data} customization={customization} />;
}
