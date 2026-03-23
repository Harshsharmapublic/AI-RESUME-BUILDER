/* Classic Template - Clean, ATS-Friendly Single Column */
export default function Classic({ data, customization }) {
  const { personal = {}, education = [], experience = [], skills = [], projects = [] } = data;
  const { primaryColor = '#2563eb', fontSize = 14, spacing = 1, fontFamily = 'Inter' } = customization;

  const style = {
    fontFamily,
    fontSize: `${fontSize}px`,
    lineHeight: spacing * 1.5,
    color: '#111827',
  };

  return (
    <div className="bg-white p-10 min-h-full" style={style}>
      {/* Header */}
      {(personal.fullName || personal.email) && (
        <div className="border-b-2 pb-5 mb-6" style={{ borderColor: primaryColor }}>
          {personal.fullName && (
            <h1 className="font-bold mb-1" style={{ fontSize: `${fontSize * 2}px`, color: '#111827' }}>
              {personal.fullName}
            </h1>
          )}
          {personal.title && (
            <p className="font-medium mb-3" style={{ color: primaryColor, fontSize: `${fontSize * 1.1}px` }}>
              {personal.title}
            </p>
          )}
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-gray-600 text-sm">
            {personal.email    && <span>✉ {personal.email}</span>}
            {personal.phone    && <span>📱 {personal.phone}</span>}
            {personal.location && <span>📍 {personal.location}</span>}
            {personal.linkedin && <span>🔗 {personal.linkedin}</span>}
            {personal.website  && <span>🌐 {personal.website}</span>}
          </div>
        </div>
      )}

      {/* Summary */}
      {personal.summary && (
        <section className="mb-6">
          <h2 className="font-bold uppercase tracking-wider text-xs mb-3 pb-1 border-b border-gray-200" style={{ color: primaryColor }}>
            Professional Summary
          </h2>
          <p className="text-gray-700 leading-relaxed">{personal.summary}</p>
        </section>
      )}

      {/* Experience */}
      {experience.length > 0 && (
        <section className="mb-6">
          <h2 className="font-bold uppercase tracking-wider text-xs mb-3 pb-1 border-b border-gray-200" style={{ color: primaryColor }}>
            Experience
          </h2>
          <div className="space-y-4">
            {experience.map((exp, i) => (
              <div key={i}>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-gray-900">{exp.position}</h3>
                    <p className="text-gray-600 text-sm">{exp.company}{exp.location ? ` · ${exp.location}` : ''}</p>
                  </div>
                  <span className="text-gray-500 text-sm whitespace-nowrap">
                    {exp.startDate}{exp.current ? ' – Present' : exp.endDate ? ` – ${exp.endDate}` : ''}
                  </span>
                </div>
                {exp.bullets?.length > 0 && (
                  <ul className="mt-2 space-y-1">
                    {exp.bullets.filter(Boolean).map((b, bi) => (
                      <li key={bi} className="text-gray-700 pl-3 relative before:content-['•'] before:absolute before:left-0 before:text-gray-400">{b}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education */}
      {education.length > 0 && (
        <section className="mb-6">
          <h2 className="font-bold uppercase tracking-wider text-xs mb-3 pb-1 border-b border-gray-200" style={{ color: primaryColor }}>
            Education
          </h2>
          <div className="space-y-3">
            {education.map((edu, i) => (
              <div key={i} className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-gray-900">{edu.degree}{edu.field ? ` in ${edu.field}` : ''}</h3>
                  <p className="text-gray-600 text-sm">{edu.institution}{edu.gpa ? ` · GPA: ${edu.gpa}` : ''}</p>
                </div>
                <span className="text-gray-500 text-sm whitespace-nowrap">
                  {edu.startDate}{edu.endDate ? ` – ${edu.endDate}` : ''}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Skills */}
      {skills.length > 0 && (
        <section className="mb-6">
          <h2 className="font-bold uppercase tracking-wider text-xs mb-3 pb-1 border-b border-gray-200" style={{ color: primaryColor }}>
            Skills
          </h2>
          <div className="space-y-1">
            {skills.map((skillGroup, i) => (
              <div key={i} className="text-sm">
                {skillGroup.category && <span className="font-semibold text-gray-900 mr-2">{skillGroup.category}:</span>}
                <span className="text-gray-700">{skillGroup.items?.join(', ')}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Projects */}
      {projects.length > 0 && (
        <section className="mb-6">
          <h2 className="font-bold uppercase tracking-wider text-xs mb-3 pb-1 border-b border-gray-200" style={{ color: primaryColor }}>
            Projects
          </h2>
          <div className="space-y-3">
            {projects.map((proj, i) => (
              <div key={i}>
                <div className="flex justify-between items-start">
                  <h3 className="font-semibold text-gray-900">{proj.name}</h3>
                  {proj.link && <a href={proj.link} className="text-xs" style={{ color: primaryColor }}>{proj.link}</a>}
                </div>
                {proj.technologies?.length > 0 && (
                  <p className="text-xs text-gray-500 mb-1">{proj.technologies.join(' · ')}</p>
                )}
                {proj.description && <p className="text-gray-700 text-sm">{proj.description}</p>}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
