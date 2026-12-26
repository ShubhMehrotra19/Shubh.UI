import { Accordion, AccordionItem } from "@/registry/ui/accordion";

export default function AccordionExample() {
  return (
    <Accordion>
      <AccordionItem title="Can I change the code?">
        Yes. It is copied into your project, so it is yours to edit.
      </AccordionItem>
      <AccordionItem title="Does it work with dark mode?">
        Yes. Add the dark class to the page, or to any part of it.
      </AccordionItem>
      <AccordionItem title="Do I need every component?">No. Add only the ones you use.</AccordionItem>
    </Accordion>
  );
}
