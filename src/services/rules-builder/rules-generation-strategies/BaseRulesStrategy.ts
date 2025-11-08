import type { RulesGenerationStrategy } from '../RulesGenerationStrategy.ts';
import { Layer, type Library, Stack } from '../../../data/dictionaries.ts';
import type { RulesContent } from '../RulesBuilderTypes.ts';
import {
  createProjectMarkdown,
  createEmptyStateMarkdown,
  getProjectMetadata,
} from '../markdown-builders/index.ts';

/**
 * Base strategy implementing common scaffolding for rules generation.
 * Uses Template Method pattern to delegate strategy-specific behavior to subclasses.
 */
export abstract class BaseRulesStrategy implements RulesGenerationStrategy {
  generateRules(
    projectName: string,
    projectDescription: string,
    selectedLibraries: Library[],
    stacksByLayer: Record<Layer, Stack[]>,
    librariesByStack: Record<Stack, Library[]>,
  ): RulesContent[] {
    const projectFile = this.createProjectFile(projectName, projectDescription);

    if (selectedLibraries.length === 0) {
      return this.handleEmptyState(projectFile);
    }

    return this.generateLibraryRules(projectFile, stacksByLayer, librariesByStack);
  }

  /**
   * Creates the initial project file with metadata
   */
  protected createProjectFile(projectName: string, projectDescription: string): RulesContent {
    const projectMarkdown = createProjectMarkdown(projectName, projectDescription);
    const { label, fileName } = getProjectMetadata();

    return {
      markdown: projectMarkdown,
      label,
      fileName,
    };
  }

  /**
   * Handles the empty state when no libraries are selected
   */
  protected handleEmptyState(projectFile: RulesContent): RulesContent[] {
    const emptyStateMarkdown = createEmptyStateMarkdown();
    return [
      {
        ...projectFile,
        markdown: projectFile.markdown + emptyStateMarkdown,
      },
    ];
  }

  /**
   * Strategy-specific implementation for generating library rules.
   * Subclasses must implement this to define single-file vs multi-file behavior.
   */
  protected abstract generateLibraryRules(
    projectFile: RulesContent,
    stacksByLayer: Record<Layer, Stack[]>,
    librariesByStack: Record<Stack, Library[]>,
  ): RulesContent[];
}
