import { BaseRulesStrategy } from './BaseRulesStrategy.ts';
import { Layer, Library, Stack } from '../../../data/dictionaries.ts';
import type { RulesContent } from '../RulesBuilderTypes.ts';
import { renderLibrarySection, iterateLayersStacksLibraries } from '../markdown-builders/index.ts';

/**
 * Strategy for single-file rules generation.
 * Combines all library rules into a single markdown file.
 */
export class SingleFileRulesStrategy extends BaseRulesStrategy {
  protected generateLibraryRules(
    projectFile: RulesContent,
    stacksByLayer: Record<Layer, Stack[]>,
    librariesByStack: Record<Stack, Library[]>,
  ): RulesContent[] {
    const libraryMarkdown = this.generateLibraryMarkdown(stacksByLayer, librariesByStack);

    return [
      {
        markdown: projectFile.markdown + libraryMarkdown,
        label: 'All Rules',
        fileName: 'rules.mdc',
      },
    ];
  }

  private generateLibraryMarkdown(
    stacksByLayer: Record<Layer, Stack[]>,
    librariesByStack: Record<Stack, Library[]>,
  ): string {
    let markdown = '';
    let currentLayer = '';
    let currentStack = '';

    iterateLayersStacksLibraries({
      stacksByLayer,
      librariesByStack,
      onLibrary: (layer, stack, library) => {
        const includeLayerHeader = layer !== currentLayer;
        const includeStackHeader = stack !== currentStack;

        if (includeLayerHeader) {
          currentLayer = layer;
        }
        if (includeStackHeader) {
          currentStack = stack;
          if (!includeLayerHeader && currentStack) {
            markdown += '\n';
          }
        }

        markdown += renderLibrarySection({
          layer,
          stack,
          library,
          includeLayerHeader,
          includeStackHeader,
        });
      },
    });

    return markdown;
  }
}
