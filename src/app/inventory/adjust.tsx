import { useLocalSearchParams } from 'expo-router';

import { StockAdjustmentForm } from '@/components/StockAdjustmentForm';
import { AccessDeniedView } from '@/components/ui/AccessDeniedView';
import { useAuth } from '@/hooks/useAuth';

export default function InventoryAdjustScreen() {
  const { permissions } = useAuth();
  const { productId } = useLocalSearchParams<{ productId?: string }>();
  const parsedId = productId ? Number.parseInt(productId, 10) : NaN;
  const initialProductId =
    Number.isSafeInteger(parsedId) && parsedId > 0 ? parsedId : undefined;

  if (!permissions.canAdjustInventory) {
    return <AccessDeniedView />;
  }

  return <StockAdjustmentForm initialProductId={initialProductId} />;
}
