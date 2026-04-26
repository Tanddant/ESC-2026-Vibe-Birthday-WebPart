import * as React from 'react';
import * as ReactDom from 'react-dom';
import { Version } from '@microsoft/sp-core-library';
import {
  type IPropertyPaneConfiguration,
  PropertyPaneSlider
} from '@microsoft/sp-property-pane';
import { BaseClientSideWebPart } from '@microsoft/sp-webpart-base';
import { IReadonlyTheme } from '@microsoft/sp-component-base';
import { graphfi, GraphFI } from "@pnp/graph";
import { SPFx } from "@pnp/graph/presets/all";

import Birthdays from './components/Birthdays';
import { IBirthdaysProps, IBirthdaysWebPartProps } from './models/IBirthdayModels';

export default class BirthdaysWebPart extends BaseClientSideWebPart<IBirthdaysWebPartProps> {

  private _isDarkTheme: boolean = false;
  private _graph!: GraphFI;

  public render(): void {
    const element: React.ReactElement<IBirthdaysProps> = React.createElement(
      Birthdays,
      {
        graph: this._graph,
        numberOfBirthdays: this.properties.numberOfBirthdays || 5,
        isDarkTheme: this._isDarkTheme,
        currentUserId: this.context.pageContext.user.loginName,
      }
    );

    ReactDom.render(element, this.domElement);
  }

  protected async onInit(): Promise<void> {
    this._graph = graphfi().using(SPFx(this.context));
  }

  protected onThemeChanged(currentTheme: IReadonlyTheme | undefined): void {
    if (!currentTheme) return;

    this._isDarkTheme = !!currentTheme.isInverted;
    const { semanticColors } = currentTheme;

    if (semanticColors) {
      this.domElement.style.setProperty('--bodyText', semanticColors.bodyText || null);
      this.domElement.style.setProperty('--link', semanticColors.link || null);
      this.domElement.style.setProperty('--linkHovered', semanticColors.linkHovered || null);
    }
  }

  protected onDispose(): void {
    ReactDom.unmountComponentAtNode(this.domElement);
  }

  protected get dataVersion(): Version {
    return Version.parse('1.0');
  }

  protected getPropertyPaneConfiguration(): IPropertyPaneConfiguration {
    return {
      pages: [
        {
          header: {
            description: 'Configure the Birthday web part'
          },
          groups: [
            {
              groupName: 'Display',
              groupFields: [
                PropertyPaneSlider('numberOfBirthdays', {
                  label: 'Number of upcoming birthdays to show',
                  min: 1,
                  max: 20,
                  step: 1,
                  showValue: true,
                  value: 5,
                })
              ]
            }
          ]
        }
      ]
    };
  }
}
