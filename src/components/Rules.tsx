import { motion } from 'motion/react';
import { ShieldCheck, ScrollText, Gavel, Users, AlertCircle } from 'lucide-react';
import { useLanguage } from '../lib/LanguageContext';

export function Rules() {
  const { t } = useLanguage();
  const icons = [
    <ShieldCheck className="text-primary" />,
    <Users className="text-secondary" />,
    <Gavel className="text-tertiary" />,
    <AlertCircle className="text-error" />
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="pt-32 pb-20 px-4 max-w-5xl mx-auto"
    >
      <div className="text-center mb-16">
        <h1 className="text-5xl font-bold mb-4">{t.rules.title}</h1>
        <p className="text-on-surface-variant text-lg">{t.rules.subtitle}</p>
      </div>

      <div className="grid gap-8">
        {t.rules.sections.map((section: any, i: number) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className="m3-card"
          >
            <div className="flex items-center gap-4 mb-6">
              <div className="p-3 bg-surface-variant rounded-2xl">
                {icons[i]}
              </div>
              <h2 className="text-2xl font-bold">{section.title}</h2>
            </div>
            <ul className="space-y-4">
              {section.rules.map((rule: string, j: number) => (
                <li key={j} className="flex gap-3 text-on-surface-variant">
                  <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                  {rule}
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
