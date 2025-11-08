import { BaseRulesStrategy } from './BaseRulesStrategy.ts';
import { Layer, type Library, Stack } from '../../../data/dictionaries.ts';
import type { RulesContent } from '../RulesBuilderTypes.ts';
import {
  renderLibrarySection,
  iterateLayersStacksLibraries,
  createLibraryFileMetadata,
} from '../markdown-builders/index.ts';

/**
 * Strategy for multi-file rules generation.
 * Creates a separate markdown file for each library.
 */
export class MultiFileRulesStrategy extends BaseRulesStrategy {
  protected generateLibraryRules(
    projectFile: RulesContent,
    stacksByLayer: Record<Layer, Stack[]>,
    librariesByStack: Record<Stack, Library[]>,
  ): RulesContent[] {
    const markdowns: RulesContent[] = [projectFile];

    iterateLayersStacksLibraries({
      stacksByLayer,
      librariesByStack,
      onLibrary: (layer, stack, library) => {
        markdowns.push(this.buildRulesContent({ layer, stack, library }));
      },
    });

    return markdowns;
  }

  private buildRulesContent({
    layer,
    stack,
    library,
  }: {
    layer: string;
    stack: string;
    library: string;
  }): RulesContent {
    const { label, fileName } = createLibraryFileMetadata(layer, stack, library);
    const markdown = renderLibrarySection({
      layer,
      stack,
      library,
      includeLayerHeader: true,
      includeStackHeader: true,
    });
    return { markdown, label, fileName };
  }
}
