/* Minimal Template - Ultra-clean, typography-focused */
export default function Minimal({ data, customization }) {
  const { personal = {}, education = [], experience = [], skills = [], projects = [] } = data;
  const { primaryColor = '#111827', fontSize = 13, spacing = 1, fontFamily = 'Inter' } = customization;

  const style = { fontFamily, fontSize: `${fontSize}px`, lineHeight: spacing * 1.6, color: '#374151' };

  return (
    <div className="bg-white p-12 min-h-full" style={style}>
      {personal.fullName && (
        <div className="mb-10">
          <h1 className="font-light tracking-tight text-gray-900" style={{ fontSize: `${fontSize * 2.2}px` }}>{personal.fullName}</h1>
          {personal.title && <p className="mt-1 font-medium" style={{ color: primaryColor, fontSize: `${fontSize}px` }}>{personal.title}</p>}
          <div className="flex flex-wrap gap-x-5 gap-y-1 mt-3 text-gray-500" style={{ fontSize: `${fontSize * 0.85}px` }}>
            {personal.email    && <span>{personal.email}</span>}
            {personal.phone    && <span>{personal.phone}</span>}
            {personal.location && <span>{personal.location}</span>}
            {personal.linkedin && <span>{personal.linkedin}</span>}
          </div>
        </div>
      )}

      {personal.summary && (
        <section className="mb-8">
          <p className="text-gray-600 leading-relaxed max-w-2xl">{personal.summary}</p>
        </section>
      )}

      {experience.length > 0 && (
        <section className="mb-8">
          <h2 className="font-semibold text-gray-400 uppercase tracking-widest mb-4" style={{ fontSize: `${fontSize * 0.7}px` }}>Work</h2>
          <div className="space-y-5">
            {experience.map((exp, i) => (
              <div key={i} className="grid grid-cols-4 gap-4">
                <div className="col-span-1 text-gray-400" style={{ fontSize: `${fontSize * 0.85}px` }}>
                  <div>{exp.startDate}{exp.current ? '–Now' : exp.endDate ? `–${exp.endDate}` : ''}</div>
                  <div className="text-gray-500">{exp.company}</div>
                </div>
                <div className="col-span-3">
                  <h3 className="font-medium text-gray-900">{exp.position}</h3>
                  {exp.bullets?.filter(Boolean).map((b, bi) => (
                    <p key={bi} className="text-gray-500 mt-1" style={{ fontSize: `${fontSize * 0.9}px` }}>— {b}</p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {education.length > 0 && (
        <section className="mb-8">
          <h2 className="font-semibold text-gray-400 uppercase tracking-widest mb-4" style={{ fontSize: `${fontSize * 0.7}px` }}>Education</h2>
          <div className="space-y-3">
            {education.map((edu, i) => (
              <div key={i} className="grid grid-cols-4 gap-4">
                <div className="col-span-1 text-gray-400 text-sm">{edu.startDate}{edu.endDate ? `–${edu.endDate}` : ''}</div>
                <div className="col-span-3">
                  <h3 className="font-medium text-gray-900">{edu.degree}{edu.field ? ` · ${edu.field}` : ''}</h3>
                  <p className="text-gray-500 text-sm">{edu.institution}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {skills.length > 0 && (
        <section className="mb-8">
          <h2 className="font-semibold text-gray-400 uppercase tracking-widest mb-4" style={{ fontSize: `${fontSize * 0.7}px` }}>Skills</h2>
          {skills.map((sg, i) => (
            <div key={i} className="grid grid-cols-4 gap-4 mb-1">
              <div className="col-span-1 text-gray-400 text-sm">{sg.category}</div>
              <div className="col-span-3 text-gray-600 text-sm">{sg.items?.join(', ')}</div>
            </div>
          ))}
        </section>
      )}

      {projects.length > 0 && (
        <section>
          <h2 className="font-semibold text-gray-400 uppercase tracking-widest mb-4" style={{ fontSize: `${fontSize * 0.7}px` }}>Projects</h2>
          <div className="space-y-3">
            {projects.map((proj, i) => (
              <div key={i} className="grid grid-cols-4 gap-4">
                <div className="col-span-1 text-gray-400 text-sm">{proj.technologies?.slice(0, 2).join(', ')}</div>
                <div className="col-span-3">
                  <h3 className="font-medium text-gray-900">{proj.name}</h3>
                  {proj.description && <p className="text-gray-500 text-sm">{proj.description}</p>}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
