/* Modern Template - Two-column with accent sidebar */
export default function Modern({ data, customization }) {
  const { personal = {}, education = [], experience = [], skills = [], projects = [] } = data;
  const { primaryColor = '#7c3aed', fontSize = 13, spacing = 1, fontFamily = 'Inter' } = customization;

  const style = { fontFamily, fontSize: `${fontSize}px`, lineHeight: spacing * 1.5 };

  return (
    <div className="bg-white min-h-full flex" style={style}>
      {/* Sidebar */}
      <div className="w-64 text-white p-8 flex-shrink-0" style={{ backgroundColor: primaryColor }}>
        {personal.fullName && (
          <div className="mb-8">
            <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center mb-4 text-3xl font-bold">
              {personal.fullName.charAt(0).toUpperCase()}
            </div>
            <h1 className="font-bold leading-tight" style={{ fontSize: `${fontSize * 1.4}px` }}>{personal.fullName}</h1>
            {personal.title && <p className="text-white/70 mt-1" style={{ fontSize: `${fontSize * 0.9}px` }}>{personal.title}</p>}
          </div>
        )}

        {/* Contact */}
        <div className="mb-6">
          <h2 className="font-bold uppercase tracking-wider mb-3 text-white/60" style={{ fontSize: `${fontSize * 0.75}px` }}>Contact</h2>
          <div className="space-y-2 text-white/80" style={{ fontSize: `${fontSize * 0.85}px` }}>
            {personal.email    && <div className="flex items-start gap-2"><span className="mt-0.5">✉</span><span className="break-all">{personal.email}</span></div>}
            {personal.phone    && <div className="flex items-start gap-2"><span>📱</span><span>{personal.phone}</span></div>}
            {personal.location && <div className="flex items-start gap-2"><span>📍</span><span>{personal.location}</span></div>}
            {personal.linkedin && <div className="flex items-start gap-2"><span>🔗</span><span className="break-all">{personal.linkedin}</span></div>}
            {personal.website  && <div className="flex items-start gap-2"><span>🌐</span><span className="break-all">{personal.website}</span></div>}
          </div>
        </div>

        {/* Skills in sidebar */}
        {skills.length > 0 && (
          <div className="mb-6">
            <h2 className="font-bold uppercase tracking-wider mb-3 text-white/60" style={{ fontSize: `${fontSize * 0.75}px` }}>Skills</h2>
            <div className="space-y-2">
              {skills.map((sg, i) => (
                <div key={i}>
                  {sg.category && <p className="text-white/60 text-xs mb-1">{sg.category}</p>}
                  <div className="flex flex-wrap gap-1">
                    {sg.items?.map((item, j) => (
                      <span key={j} className="px-2 py-0.5 rounded text-xs bg-white/10 text-white/80">{item}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Main content */}
      <div className="flex-1 p-8 text-gray-800">
        {personal.summary && (
          <section className="mb-6">
            <h2 className="font-bold uppercase tracking-wider text-xs mb-3 pb-2 border-b-2" style={{ color: primaryColor, borderColor: primaryColor }}>
              About Me
            </h2>
            <p className="text-gray-600 leading-relaxed">{personal.summary}</p>
          </section>
        )}

        {experience.length > 0 && (
          <section className="mb-6">
            <h2 className="font-bold uppercase tracking-wider text-xs mb-3 pb-2 border-b-2" style={{ color: primaryColor, borderColor: primaryColor }}>
              Experience
            </h2>
            <div className="space-y-5">
              {experience.map((exp, i) => (
                <div key={i} className="relative pl-4 border-l-2" style={{ borderColor: `${primaryColor}40` }}>
                  <div className="absolute -left-1.5 top-1 w-3 h-3 rounded-full" style={{ backgroundColor: primaryColor }}/>
                  <div className="flex justify-between">
                    <div>
                      <h3 className="font-semibold text-gray-900">{exp.position}</h3>
                      <p className="text-gray-500 text-sm">{exp.company}</p>
                    </div>
                    <span className="text-gray-400 text-xs whitespace-nowrap ml-4">
                      {exp.startDate}{exp.current ? ' – Present' : exp.endDate ? ` – ${exp.endDate}` : ''}
                    </span>
                  </div>
                  {exp.bullets?.length > 0 && (
                    <ul className="mt-2 space-y-1">
                      {exp.bullets.filter(Boolean).map((b, bi) => (
                        <li key={bi} className="text-gray-600 text-sm pl-3 relative before:content-['▸'] before:absolute before:left-0" style={{ color: primaryColor }}><span className="text-gray-600">{b}</span></li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {education.length > 0 && (
          <section className="mb-6">
            <h2 className="font-bold uppercase tracking-wider text-xs mb-3 pb-2 border-b-2" style={{ color: primaryColor, borderColor: primaryColor }}>
              Education
            </h2>
            <div className="space-y-3">
              {education.map((edu, i) => (
                <div key={i} className="flex justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900">{edu.degree}{edu.field ? ` in ${edu.field}` : ''}</h3>
                    <p className="text-gray-500 text-sm">{edu.institution}</p>
                  </div>
                  <span className="text-gray-400 text-xs">{edu.startDate}{edu.endDate ? ` – ${edu.endDate}` : ''}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {projects.length > 0 && (
          <section>
            <h2 className="font-bold uppercase tracking-wider text-xs mb-3 pb-2 border-b-2" style={{ color: primaryColor, borderColor: primaryColor }}>
              Projects
            </h2>
            <div className="space-y-3">
              {projects.map((proj, i) => (
                <div key={i}>
                  <h3 className="font-semibold text-gray-900">{proj.name}{proj.technologies?.length > 0 && <span className="font-normal text-gray-400 text-xs ml-2">({proj.technologies.join(', ')})</span>}</h3>
                  {proj.description && <p className="text-gray-600 text-sm mt-0.5">{proj.description}</p>}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
