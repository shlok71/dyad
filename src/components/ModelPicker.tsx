import { type LargeLanguageModel } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";
import { useLanguageModelsByProviders } from "@/hooks/useLanguageModelsByProviders";
import { useSettings } from "@/hooks/useSettings";

export function ModelPicker() {
  const { settings, updateSettings } = useSettings();
  const onModelSelect = (model: LargeLanguageModel) => {
    updateSettings({ selectedModel: model });
  };

  const [open, setOpen] = useState(false);

  const { data: modelsByProviders, isLoading: modelsByProvidersLoading } =
    useLanguageModelsByProviders();

  const getModelDisplayName = () => {
    if (
      modelsByProviders &&
      settings.selectedModel &&
      modelsByProviders[settings.selectedModel.provider]
    ) {
      const foundModel = modelsByProviders[
        settings.selectedModel.provider
      ].find((model) => model.apiName === settings.selectedModel.name);
      if (foundModel) {
        return foundModel.displayName;
      }
    }
    return settings.selectedModel?.name;
  };

  if (!settings) {
    return null;
  }

  const modelDisplayName = getModelDisplayName();
  const puterModels =
    modelsByProviders && modelsByProviders["puter"]
      ? modelsByProviders["puter"]
      : [];

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-2 h-8 max-w-[130px] px-1.5 text-xs-sm"
            >
              <span className="truncate">{modelDisplayName}</span>
            </Button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent>{modelDisplayName}</TooltipContent>
      </Tooltip>
      <DropdownMenuContent
        className="w-64"
        align="start"
        onCloseAutoFocus={(e) => e.preventDefault()}
      >
        <DropdownMenuLabel>Puter.ai Models</DropdownMenuLabel>
        <DropdownMenuSeparator />

        {modelsByProvidersLoading ? (
          <div className="text-xs text-center py-2 text-muted-foreground">
            Loading models...
          </div>
        ) : (
          puterModels.map((model) => (
            <Tooltip key={`puter-${model.apiName}`}>
              <TooltipTrigger asChild>
                <DropdownMenuItem
                  className={
                    settings.selectedModel.provider === "puter" &&
                    settings.selectedModel.name === model.apiName
                      ? "bg-secondary"
                      : ""
                  }
                  onClick={() => {
                    onModelSelect({
                      name: model.apiName,
                      provider: "puter",
                    });
                    setOpen(false);
                  }}
                >
                  <div className="flex justify-between items-start w-full">
                    <span>{model.displayName}</span>
                  </div>
                </DropdownMenuItem>
              </TooltipTrigger>
              <TooltipContent side="right">{model.description}</TooltipContent>
            </Tooltip>
          ))
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
