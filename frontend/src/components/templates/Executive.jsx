/* Executive Template - Bold header, formal and authoritative */
export default function Executive({ data, customization }) {
  const { personal = {}, education = [], experience = [], skills = [], projects = [] } = data;
  const { primaryColor = '#1e3a5f', fontSize = 13, spacing = 1, fontFamily = 'Georgia, serif' } = customization;

  const style = { fontFamily, fontSize: `${fontSize}px`, lineHeight: spacing * 1.5, color: '#1f2937' };

  return (
    <div className="bg-white min-h-full" style={style}>
      {/* Bold header */}
      <div className="px-10 py-8 text-white" style={{ backgroundColor: primaryColor }}>
        {personal.fullName && (
          <h1 className="font-bold tracking-wide" style={{ fontSize: `${fontSize * 2.5}px`, fontFamily: 'Georgia, serif' }}>
            {personal.fullName}
          </h1>
        )}
        {personal.title && (
          <p className="mt-1 font-light text-white/80" style={{ fontSize: `${fontSize * 1.1}px`, letterSpacing: '0.1em' }}>
            {personal.title.toUpperCase()}
          </p>
        )}
        <div className="flex flex-wrap gap-x-6 mt-4 text-white/70" style={{ fontSize: `${fontSize * 0.85}px` }}>
          {personal.email    && <span>✉ {personal.email}</span>}
          {personal.phone    && <span>✆ {personal.phone}</span>}
          {personal.location && <span>⌖ {personal.location}</span>}
          {personal.linkedin && <span>in {personal.linkedin}</span>}
        </div>
      </div>

      <div className="px-10 py-8">
        {personal.summary && (
          <section className="mb-7">
            <h2 className="font-bold text-xs uppercase tracking-wider mb-2 pb-1" style={{ color: primaryColor, borderBottom: `2px solid ${primaryColor}` }}>
              Executive Summary
            </h2>
            <p className="text-gray-700 leading-relaxed italic">{personal.summary}</p>
          </section>
        )}

        {experience.length > 0 && (
          <section className="mb-7">
            <h2 className="font-bold text-xs uppercase tracking-wider mb-3 pb-1" style={{ color: primaryColor, borderBottom: `2px solid ${primaryColor}` }}>
              Professional Experience
            </h2>
            <div className="space-y-5">
              {experience.map((exp, i) => (
                <div key={i}>
                  <div className="flex justify-between items-baseline">
                    <h3 className="font-bold text-gray-900">{exp.position}</h3>
                    <span className="text-gray-500 text-sm">{exp.startDate}{exp.current ? ' – Present' : exp.endDate ? ` – ${exp.endDate}` : ''}</span>
                  </div>
                  <p className="font-semibold text-sm mb-2" style={{ color: primaryColor }}>{exp.company}{exp.location ? `, ${exp.location}` : ''}</p>
                  {exp.bullets?.filter(Boolean).map((b, bi) => (
                    <p key={bi} className="text-gray-600 text-sm ml-3 mb-1">◆ {b}</p>
                  ))}
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="grid grid-cols-2 gap-8">
          {education.length > 0 && (
            <section>
              <h2 className="font-bold text-xs uppercase tracking-wider mb-3 pb-1" style={{ color: primaryColor, borderBottom: `2px solid ${primaryColor}` }}>
                Education
              </h2>
              {education.map((edu, i) => (
                <div key={i} className="mb-3">
                  <h3 className="font-semibold text-gray-900">{edu.degree}</h3>
                  {edu.field && <p className="text-sm text-gray-600">{edu.field}</p>}
                  <p className="text-sm text-gray-500">{edu.institution}</p>
                  <p className="text-xs text-gray-400">{edu.startDate}{edu.endDate ? ` – ${edu.endDate}` : ''}</p>
                </div>
              ))}
            </section>
          )}

          {skills.length > 0 && (
            <section>
              <h2 className="font-bold text-xs uppercase tracking-wider mb-3 pb-1" style={{ color: primaryColor, borderBottom: `2px solid ${primaryColor}` }}>
                Core Competencies
              </h2>
              {skills.map((sg, i) => (
                <div key={i} className="mb-2">
                  {sg.category && <p className="font-semibold text-sm text-gray-700">{sg.category}</p>}
                  <p className="text-sm text-gray-600">{sg.items?.join(' · ')}</p>
                </div>
              ))}
            </section>
          )}
        </div>

        {projects.length > 0 && (
          <section className="mt-7">
            <h2 className="font-bold text-xs uppercase tracking-wider mb-3 pb-1" style={{ color: primaryColor, borderBottom: `2px solid ${primaryColor}` }}>
              Notable Projects
            </h2>
            <div className="space-y-2">
              {projects.map((proj, i) => (
                <div key={i}>
                  <h3 className="font-semibold text-gray-900">{proj.name}</h3>
                  {proj.description && <p className="text-gray-600 text-sm">{proj.description}</p>}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
