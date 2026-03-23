/* Creative Template - Colorful accent blocks with modern design */
export default function Creative({ data, customization }) {
  const { personal = {}, education = [], experience = [], skills = [], projects = [] } = data;
  const { primaryColor = '#ec4899', fontSize = 13, spacing = 1, fontFamily = 'Inter' } = customization;

  const style = { fontFamily, fontSize: `${fontSize}px`, lineHeight: spacing * 1.5, color: '#374151' };
  const lightBg = `${primaryColor}15`;

  return (
    <div className="bg-white min-h-full" style={style}>
      {/* Creative header with geometric accent */}
      <div className="relative overflow-hidden px-10 py-8" style={{ backgroundColor: lightBg }}>
        <div className="absolute top-0 right-0 w-48 h-48 rounded-full opacity-20" style={{ backgroundColor: primaryColor, transform: 'translate(30%, -30%)' }}/>
        <div className="absolute bottom-0 left-0 w-32 h-32 rounded-full opacity-10" style={{ backgroundColor: primaryColor, transform: 'translate(-30%, 30%)' }}/>
        <div className="relative">
          {personal.fullName && (
            <h1 className="font-black tracking-tight text-gray-900" style={{ fontSize: `${fontSize * 2.2}px` }}>{personal.fullName}</h1>
          )}
          {personal.title && (
            <p className="font-semibold mt-1" style={{ color: primaryColor, fontSize: `${fontSize * 1.1}px` }}>{personal.title}</p>
          )}
          <div className="flex flex-wrap gap-x-5 mt-3 text-gray-500" style={{ fontSize: `${fontSize * 0.85}px` }}>
            {personal.email    && <span className="flex items-center gap-1">📧 {personal.email}</span>}
            {personal.phone    && <span className="flex items-center gap-1">📱 {personal.phone}</span>}
            {personal.location && <span className="flex items-center gap-1">📍 {personal.location}</span>}
            {personal.linkedin && <span className="flex items-center gap-1">💼 {personal.linkedin}</span>}
            {personal.website  && <span className="flex items-center gap-1">🌐 {personal.website}</span>}
          </div>
        </div>
      </div>

      <div className="px-10 py-6">
        {personal.summary && (
          <section className="mb-6 p-4 rounded-xl" style={{ backgroundColor: lightBg }}>
            <p className="text-gray-700 leading-relaxed">{personal.summary}</p>
          </section>
        )}

        {experience.length > 0 && (
          <section className="mb-6">
            <h2 className="font-bold mb-3 flex items-center gap-2" style={{ color: primaryColor }}>
              <span className="w-5 h-0.5 inline-block" style={{ backgroundColor: primaryColor }}/>
              Experience
            </h2>
            <div className="space-y-4">
              {experience.map((exp, i) => (
                <div key={i} className="pl-4" style={{ borderLeft: `3px solid ${primaryColor}` }}>
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-gray-900">{exp.position}</h3>
                      <p className="font-medium text-sm" style={{ color: primaryColor }}>{exp.company}</p>
                    </div>
                    <span className="text-xs text-white px-2 py-1 rounded-full" style={{ backgroundColor: primaryColor }}>
                      {exp.startDate}{exp.current ? '–Now' : exp.endDate ? `–${exp.endDate}` : ''}
                    </span>
                  </div>
                  <ul className="mt-2 space-y-1">
                    {exp.bullets?.filter(Boolean).map((b, bi) => (
                      <li key={bi} className="text-gray-600 text-sm">→ {b}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="grid grid-cols-2 gap-6">
          {education.length > 0 && (
            <section>
              <h2 className="font-bold mb-3 flex items-center gap-2" style={{ color: primaryColor }}>
                <span className="w-5 h-0.5 inline-block" style={{ backgroundColor: primaryColor }}/>
                Education
              </h2>
              {education.map((edu, i) => (
                <div key={i} className="mb-3 p-3 rounded-lg" style={{ backgroundColor: lightBg }}>
                  <h3 className="font-semibold text-gray-900 text-sm">{edu.degree}</h3>
                  <p className="text-gray-500 text-xs">{edu.institution}</p>
                  <p className="text-xs mt-1" style={{ color: primaryColor }}>{edu.startDate}{edu.endDate ? ` – ${edu.endDate}` : ''}</p>
                </div>
              ))}
            </section>
          )}

          {skills.length > 0 && (
            <section>
              <h2 className="font-bold mb-3 flex items-center gap-2" style={{ color: primaryColor }}>
                <span className="w-5 h-0.5 inline-block" style={{ backgroundColor: primaryColor }}/>
                Skills
              </h2>
              {skills.map((sg, i) => (
                <div key={i} className="mb-2">
                  {sg.category && <p className="font-semibold text-xs text-gray-500 uppercase tracking-wide mb-1">{sg.category}</p>}
                  <div className="flex flex-wrap gap-1">
                    {sg.items?.map((item, j) => (
                      <span key={j} className="px-2 py-0.5 rounded-full text-xs text-white" style={{ backgroundColor: primaryColor + 'cc' }}>{item}</span>
                    ))}
                  </div>
                </div>
              ))}
            </section>
          )}
        </div>

        {projects.length > 0 && (
          <section className="mt-6">
            <h2 className="font-bold mb-3 flex items-center gap-2" style={{ color: primaryColor }}>
              <span className="w-5 h-0.5 inline-block" style={{ backgroundColor: primaryColor }}/>
              Projects
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {projects.map((proj, i) => (
                <div key={i} className="p-3 rounded-xl border" style={{ borderColor: primaryColor + '40', backgroundColor: lightBg }}>
                  <h3 className="font-bold text-gray-900 text-sm">{proj.name}</h3>
                  {proj.technologies?.length > 0 && (
                    <div className="flex flex-wrap gap-1 my-1">
                      {proj.technologies.slice(0, 3).map((t, ti) => (
                        <span key={ti} className="text-xs px-1.5 py-0.5 rounded" style={{ backgroundColor: primaryColor + '30', color: primaryColor }}>{t}</span>
                      ))}
                    </div>
                  )}
                  {proj.description && <p className="text-gray-600 text-xs">{proj.description}</p>}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
