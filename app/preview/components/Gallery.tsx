"use client";

import Accordion from "@/registry/examples/accordion";
import Badge from "@/registry/examples/badge";
import Button from "@/registry/examples/button";
import Checkbox from "@/registry/examples/checkbox";
import Combobox from "@/registry/examples/combobox";
import CommandMenu from "@/registry/examples/command-menu";
import DataTable from "@/registry/examples/data-table";
import DatePicker from "@/registry/examples/date-picker";
import Dialog from "@/registry/examples/dialog";
import Drawer from "@/registry/examples/drawer";
import FileDrop from "@/registry/examples/file-drop";
import Input from "@/registry/examples/input";
import Menu from "@/registry/examples/menu";
import OtpInput from "@/registry/examples/otp-input";
import Popover from "@/registry/examples/popover";
import RadioGroup from "@/registry/examples/radio-group";
import Select from "@/registry/examples/select";
import Skeleton from "@/registry/examples/skeleton";
import Slider from "@/registry/examples/slider";
import Switch from "@/registry/examples/switch";
import Tabs from "@/registry/examples/tabs";
import Textarea from "@/registry/examples/textarea";
import ThemeToggle from "@/registry/examples/theme-toggle";
import Toast from "@/registry/examples/toast";
import Tooltip from "@/registry/examples/tooltip";
import accordionMeta from "@/registry/meta/accordion";
import badgeMeta from "@/registry/meta/badge";
import buttonMeta from "@/registry/meta/button";
import checkboxMeta from "@/registry/meta/checkbox";
import comboboxMeta from "@/registry/meta/combobox";
import commandMenuMeta from "@/registry/meta/command-menu";
import dataTableMeta from "@/registry/meta/data-table";
import datePickerMeta from "@/registry/meta/date-picker";
import dialogMeta from "@/registry/meta/dialog";
import drawerMeta from "@/registry/meta/drawer";
import fileDropMeta from "@/registry/meta/file-drop";
import inputMeta from "@/registry/meta/input";
import menuMeta from "@/registry/meta/menu";
import otpInputMeta from "@/registry/meta/otp-input";
import popoverMeta from "@/registry/meta/popover";
import radioGroupMeta from "@/registry/meta/radio-group";
import selectMeta from "@/registry/meta/select";
import skeletonMeta from "@/registry/meta/skeleton";
import sliderMeta from "@/registry/meta/slider";
import switchControlMeta from "@/registry/meta/switch";
import tabsMeta from "@/registry/meta/tabs";
import textareaMeta from "@/registry/meta/textarea";
import themeToggleMeta from "@/registry/meta/theme-toggle";
import toastMeta from "@/registry/meta/toast";
import tooltipMeta from "@/registry/meta/tooltip";
import { Toaster } from "@/registry/ui/toast";

const all = [
  { meta: buttonMeta, Example: Button },
  { meta: menuMeta, Example: Menu },
  { meta: commandMenuMeta, Example: CommandMenu },
  { meta: themeToggleMeta, Example: ThemeToggle },
  { meta: inputMeta, Example: Input },
  { meta: textareaMeta, Example: Textarea },
  { meta: selectMeta, Example: Select },
  { meta: comboboxMeta, Example: Combobox },
  { meta: checkboxMeta, Example: Checkbox },
  { meta: radioGroupMeta, Example: RadioGroup },
  { meta: switchControlMeta, Example: Switch },
  { meta: sliderMeta, Example: Slider },
  { meta: otpInputMeta, Example: OtpInput },
  { meta: datePickerMeta, Example: DatePicker },
  { meta: fileDropMeta, Example: FileDrop },
  { meta: dialogMeta, Example: Dialog },
  { meta: drawerMeta, Example: Drawer },
  { meta: popoverMeta, Example: Popover },
  { meta: tooltipMeta, Example: Tooltip },
  { meta: toastMeta, Example: Toast },
  { meta: accordionMeta, Example: Accordion },
  { meta: tabsMeta, Example: Tabs },
  { meta: dataTableMeta, Example: DataTable },
  { meta: skeletonMeta, Example: Skeleton },
  { meta: badgeMeta, Example: Badge },
];

const groups = [...new Set(all.map(({ meta }) => meta.group))];

/** Every building block with its example, in the page's own mode. */
export default function Gallery() {
  return (
    <>
      {groups.map((group) => (
        <section key={group} aria-labelledby={group} className="pt-20">
          <h2 id={group} className="text-title">{group}</h2>
          <div className="mt-8 border-b border-site-line">
            {all.filter(({ meta }) => meta.group === group).map(({ meta, Example }) => (
              <article
                key={meta.name}
                aria-labelledby={meta.name}
                className="grid gap-x-10 gap-y-5 border-t border-site-line py-8 md:grid-cols-[15rem_minmax(0,1fr)]"
              >
                <div>
                  <h3 id={meta.name} className="text-heading">{meta.title}</h3>
                  <p className="mt-1 text-small text-site-quiet">{meta.purpose}</p>
                </div>
                <div data-sample={meta.name} className="min-w-0 bg-cr-canvas p-5 font-sample text-cr-ink sm:p-8">
                  <Example />
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}
      <Toaster />
    </>
  );
}
