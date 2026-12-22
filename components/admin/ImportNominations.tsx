import { getCategories, getYears } from '@/services/prisma';
import { ImportNominationsForm } from './ImportNominationsForm';

export const ImportNominations = async () => {
  const categories = await getCategories([]);
  const years = await getYears();

  return (
    <ImportNominationsForm
      availableCategories={categories}
      availableYears={years}
    />
  );
};
