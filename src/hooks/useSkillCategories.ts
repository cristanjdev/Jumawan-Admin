import { useEffect } from 'react';
import { useSkillCategoryStore } from '@/stores/useSkillCategoryStore';
import { loadOnce } from '@/lib/loadOnce';

export function useSkillCategories() {
    const store = useSkillCategoryStore();

    useEffect(() => {
        loadOnce('skillCategories', [], store.fetchCategories, () => !!useSkillCategoryStore.getState().error);
    }, []);

    return {
        categories: store.categories,
        loading: store.loading,
        error: store.error,
        createCategory: store.createCategory,
        updateCategory: store.updateCategory,
        deleteCategory: store.deleteCategory,
        toggleActive: store.toggleActive,
        reorderCategories: store.reorderCategories,
        refetch: store.fetchCategories,
    };
}
