import { useEffect } from 'react';
import { useAboutSectionStore } from '@/stores/useAboutSectionStore';
import { loadOnce } from '@/lib/loadOnce';

export function useAboutSection() {
    const store = useAboutSectionStore();

    useEffect(() => {
        loadOnce('aboutImages', [], store.fetchImages, () => !!useAboutSectionStore.getState().error);
    }, []);

    return {
        images: store.images,
        loading: store.loading,
        error: store.error,
        createImage: store.createImage,
        updateImage: store.updateImage,
        deleteImage: store.deleteImage,
        toggleActive: store.toggleActive,
        reorderImages: store.reorderImages,
        refetch: store.fetchImages,
    };
}
