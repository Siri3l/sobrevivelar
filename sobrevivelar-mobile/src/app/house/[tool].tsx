import { Redirect, Stack, useLocalSearchParams } from 'expo-router';
import { HouseWorkspace, houseTools } from '@/components/HouseWorkspace';

export default function HouseTool() {
  const { tool } = useLocalSearchParams<{ tool: string }>();
  if (tool !== 'shopping' && tool !== 'stock' && tool !== 'task' && tool !== 'expense') return <Redirect href="/home" />;
  return (
    <>
      <Stack.Screen options={{ title: houseTools[tool].title }} />
      <HouseWorkspace key={tool} part={tool} />
    </>
  );
}
