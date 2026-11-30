import AdminPanel from './AdminPanel';

import { localizedMetadata } from '../../lib/lang-server';

export const generateMetadata = localizedMetadata({ title: 'Administration', robots: { index: false, follow: false } }, { title: 'Administración', robots: { index: false, follow: false } });

export default function Page() {
  return <AdminPanel />;
}
