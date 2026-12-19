import { getCategories } from '@/services/prisma';
import { AddYearForm } from './AddYearForm';

export const AddYear = async () => {
  const categories = await getCategories([]);

  return <AddYearForm availableCategories={categories} />;
};
