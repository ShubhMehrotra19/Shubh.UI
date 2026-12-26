import { Tabs, TabsList, TabsPanel, TabsTab } from "@/registry/ui/tabs";

export default function TabsExample() {
  return (
    <Tabs defaultValue="write">
      <TabsList aria-label="Comment">
        <TabsTab value="write">Write</TabsTab>
        <TabsTab value="preview">Preview</TabsTab>
        <TabsTab value="history" disabled>History</TabsTab>
      </TabsList>
      <TabsPanel value="write" className="px-4 text-sm">Your draft is saved as you type.</TabsPanel>
      <TabsPanel value="preview" className="px-4 text-sm">This is how others will see it.</TabsPanel>
    </Tabs>
  );
}
