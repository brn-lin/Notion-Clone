export default {
  extends: ["stylelint-config-standard"],
  plugins: ["stylelint-order"],

  rules: {
    "selector-class-pattern": null,
    "no-descending-specificity": null,

    "order/properties-order": [
      {
        groupName: "Layout",
        properties: [
          "display",
          "flex",
          "flex-direction",
          "justify-content",
          "align-items",
          "width",
          "min-width",
          "max-width",
          "height",
          "min-height",
          "max-height",
          "overflow",
          "overflow-x",
          "overflow-y",
          "gap",
        ],
      },

      {
        groupName: "Positioning",
        properties: ["position", "top", "bottom", "left", "right", "z-index"],
      },

      {
        groupName: "Typography",
        properties: [
          "font-family",
          "font-size",
          "font-weight",
          "line-height",
          "text-align",
          "white-space",
          "text-overflow",
        ],
      },

      {
        groupName: "Visual",
        properties: [
          "color",
          "background-color",
          "background",
          "border",
          "border-color",
          "border-top",
          "border-bottom",
          "border-left",
          "border-right",
          "border-radius",
          "transition",
          "box-shadow",
          "opacity",
          "cursor",
        ],
      },

      {
        groupName: "Generated content",
        properties: ["content"],
      },

      {
        groupName: "Spacing",
        properties: [
          "margin",
          "margin-top",
          "margin-bottom",
          "margin-left",
          "margin-right",
          "padding",
          "padding-inline",
          "padding-top",
          "padding-bottom",
          "padding-left",
          "padding-right",
        ],
      },
    ],
  },
};
