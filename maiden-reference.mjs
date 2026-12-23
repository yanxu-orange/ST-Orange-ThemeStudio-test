const common = {
  "body": "#52393a",
  "input": {
    "enabled": true,
    "idle": "水光潋滟晴方好",
    "color": "#503338",
    "size": 16
  },
  "composer": {
    "minHeight": 44,
    "color": "#52393a",
    "background": {
      "enabled": true,
      "color": "#fff8f6",
      "opacity": 88,
      "radius": 6
    }
  },
  "sendTools": {
    "size": 36,
    "gap": 5,
    "iconSize": 22
  },
  "sendFrame": {
    "layout": "inline",
    "padX": 8,
    "padY": 8,
    "borderWidth": 1,
    "radius": 12,
    "color": "#fdf9f5",
    "borderColor": "#eab8c3",
    "borderColorMode": "solid"
  },
  "sendIcons": {
    "buttons": {
      "options_button": {
        "kind": "image",
        "id": "reading-flat-input-options_button"
      },
      "extensionsMenuButton": {
        "kind": "image",
        "id": "reading-flat-input-extensionsmenubutton"
      },
      "send_but": {
        "kind": "image",
        "id": "reading-flat-input-send_but"
      },
      "mes_stop": {
        "kind": "image",
        "id": "reading-flat-input-mes_stop"
      }
    },
    "images": {
      "reading-flat-input-options_button": {
        "name": "窗边读札 · 菜单",
        "image": "@flat/input-options_button.png"
      },
      "reading-flat-input-extensionsmenubutton": {
        "name": "窗边读札 · 魔棒工具",
        "image": "@flat/input-extensionsmenubutton.png"
      },
      "reading-flat-input-send_but": {
        "name": "窗边读札 · 发送",
        "image": "@flat/input-send_but.png"
      },
      "reading-flat-input-mes_stop": {
        "name": "窗边读札 · 停止",
        "image": "@flat/input-mes_stop.png"
      }
    }
  },
  "sharedText": {
    "size": 14,
    "color": "#52393a",
    "muted": "#685d60",
    "accent": "#854453"
  },
  "sharedPanel": {
    "background": "#fdfaf9",
    "borderColor": "#e6dadb",
    "borderWidth": 1,
    "radius": 9
  },
  "sharedTitles": {
    "size": 16,
    "weight": 600,
    "color": "#52393a",
    "radius": 5,
    "background": "#f2e7e9"
  },
  "sharedButtons": {
    "color": "#52393a",
    "background": "#fcf5f5",
    "borderColor": "#dfcbd0",
    "hover": "#f0e2e6",
    "radius": 5
  },
  "sharedFields": {
    "color": "#52393a",
    "background": "#fffdfc",
    "borderColor": "#dfcbd0",
    "focusColor": "#854453",
    "radius": 5
  }
};
const phone = {
  "reasoningStyle": {
    "title": {
      "content": "查看思维",
      "arrow": false,
      "overlay": {
        "mode": "avatar",
        "center": 39,
        "rise": 21,
        "size": 20,
        "minWidth": 300
      },
      "background": {
        "mode": "image",
        "color": "#eeeeee",
        "asset": "reading-desktop-portrait-reasoning-flower",
        "fit": "contain",
        "focalX": 50,
        "focalY": 50,
        "opacity": 78
      },
      "size": 14
    },
    "body": {
      "background": "color",
      "radius": 8,
      "borderWidth": 1,
      "borderColor": "#ebcfd1",
      "borderStyle": "solid",
      "paddingX": 14,
      "paddingY": 11,
      "backgroundColor": "#fffcf9",
      "size": 15,
      "colorSource": "custom",
      "color": "#52393a"
    },
    "images": {
      "reading-desktop-portrait-reasoning-flower": {
        "name": "小头像阅读 · 思维入口粉花",
        "image": "@desktop-portrait/reasoning-flower.png"
      }
    }
  },
  "messageButtons": {
    "roles": {
      "common": {
        "appearance": {
          "fontSize": 12,
          "colorSource": "custom",
          "color": "#985761"
        }
      }
    },
    "buttons": {},
    "images": {}
  },
  "nativeStats": {
    "roles": {
      "common": {
        "floor": {
          "appearance": {
            "source": "custom",
            "size": 12,
            "colorSource": "custom",
            "color": "#52393a",
            "weight": "500"
          },
          "region": "footer",
          "before": "NO.",
          "after": "",
          "icon": {
            "style": "maiden",
            "size": 12
          }
        },
        "tokens": {
          "appearance": {
            "source": "custom",
            "size": 12,
            "colorSource": "custom",
            "color": "#52393a",
            "weight": "500"
          },
          "region": "footer",
          "icon": {
            "style": "maiden",
            "size": 12
          }
        },
        "time": {
          "appearance": {
            "source": "custom",
            "size": 12,
            "colorSource": "custom",
            "color": "#52393a",
            "weight": "500"
          },
          "region": "footer",
          "icon": {
            "style": "maiden",
            "size": 12
          }
        }
      }
    }
  },
  "cardAppearance": {
    "base": {
      "color": "#fdf9f5",
      "opacity": 100
    },
    "radius": 11,
    "border": {
      "range": "all",
      "source": "custom",
      "style": "solid",
      "edges": [
        "top",
        "right",
        "bottom",
        "left"
      ],
      "color": "#eab8c3",
      "width": 1
    },
    "shadow": false,
    "accent": "#854453"
  },
  "bodyText": {
    "fontSource": "library",
    "font": "source-han-serif-cn",
    "size": 16,
    "lineHeight": 1.6,
    "paragraphGap": 4,
    "inset": 0,
    "paddingLeft": 14,
    "paddingRight": 14,
    "indent": false
  },
  "bodyPanel": {
    "enabled": true,
    "artwork": {
      "slots": {
        "corner": "reading-desktop-portrait-body-leaves"
      },
      "images": {
        "reading-desktop-portrait-body-leaves": {
          "name": "小头像阅读 · 正文角叶",
          "image": "@desktop-portrait/body-leaves.png"
        }
      },
      "veil": 12
    },
    "color": "#fffcf9",
    "borderColor": "#ebcfd1",
    "radius": 8,
    "paddingY": 9
  },
  "topbarAppearance": {
    "iconSize": 20,
    "buttonSize": 32,
    "gap": 2,
    "padY": 4,
    "borderWidth": 1,
    "radius": 10,
    "background": "#fdf9f5",
    "borderColor": "#eab8c3",
    "border": "show",
    "shadow": "hide"
  },
  "avatarDecor": {
    "text": [
      {
        "id": "default-caption",
        "content": "拾一页春光",
        "scope": "both",
        "visible": true,
        "widthMode": "custom",
        "fontSource": "library",
        "font": "source-han-serif-cn",
        "width": 28,
        "scaleX": 1,
        "x": 69,
        "y": 59,
        "size": 11,
        "lineHeight": 1.25,
        "color": "#854453"
      }
    ],
    "art": [
      {
        "id": "reading-desktop-portrait-quill-line-long",
        "kind": "image",
        "name": "姓名羽笔和细线",
        "width": 27,
        "widthUnit": "px",
        "side": "left",
        "vertical": "top",
        "x": 29,
        "y": 68,
        "offsetUnit": "percent",
        "rotation": 0,
        "opacity": 100,
        "asset": "reading-desktop-portrait-quill-line-long",
        "cover": false,
        "imageSizing": {
          "mode": "manual",
          "fit": "cover",
          "height": 17,
          "heightUnit": "px",
          "lockRatio": false,
          "ratio": 4.4,
          "driver": "width",
          "focalX": 0,
          "focalY": 50
        },
        "scope": "both"
      },
      {
        "id": "reading-desktop-portrait-bookmark",
        "kind": "image",
        "name": "文案书签",
        "width": 38,
        "widthUnit": "percent",
        "side": "left",
        "vertical": "top",
        "x": 61,
        "y": 67,
        "offsetUnit": "percent",
        "rotation": 0,
        "opacity": 100,
        "asset": "reading-desktop-portrait-bookmark",
        "cover": false,
        "imageSizing": {
          "mode": "manual",
          "fit": "fill",
          "height": 20,
          "heightUnit": "px",
          "lockRatio": false,
          "ratio": 9.421686746987952,
          "driver": "width",
          "focalX": 50,
          "focalY": 50
        },
        "scope": "both"
      }
    ],
    "order": [
      "art:reading-desktop-portrait-quill-line-long",
      "art:reading-desktop-portrait-bookmark",
      "text:default-caption"
    ],
    "attached": {
      "layers": [
        {
          "id": "reading-desktop-portrait-avatar-rim",
          "kind": "image",
          "name": "头像白粉描边",
          "width": 48,
          "widthUnit": "px",
          "side": "left",
          "vertical": "top",
          "x": 0,
          "y": 0,
          "offsetUnit": "px",
          "rotation": 0,
          "opacity": 100,
          "asset": "reading-desktop-portrait-avatar-rim",
          "cover": false,
          "imageSizing": {
            "mode": "manual",
            "fit": "fill",
            "height": 48,
            "heightUnit": "px",
            "lockRatio": false,
            "ratio": 1,
            "driver": "width",
            "focalX": 50,
            "focalY": 50
          },
          "scope": "both"
        }
      ],
      "order": [
        "avatar",
        "reading-desktop-portrait-avatar-rim"
      ]
    }
  },
  "avatarDecorAssets": {
    "images": {
      "reading-desktop-portrait-quill-line-long": {
        "name": "小头像阅读 · 姓名羽笔长线",
        "image": "@desktop-portrait/quill-line-long.png"
      },
      "reading-desktop-portrait-bookmark": {
        "name": "小头像阅读 · 文案书签",
        "image": "@desktop-portrait/bookmark.png"
      },
      "reading-desktop-portrait-avatar-rim": {
        "name": "小头像阅读 · 头像白粉描边",
        "image": "@desktop-portrait/avatar-rim.png"
      }
    }
  }
};
const desktop = {
  "reasoningStyle": {
    "title": {
      "content": "查看思维",
      "arrow": false,
      "overlay": {
        "mode": "avatar",
        "center": 39,
        "rise": 21,
        "size": 20,
        "minWidth": 300
      },
      "background": {
        "mode": "image",
        "color": "#eeeeee",
        "asset": "reading-desktop-portrait-reasoning-flower",
        "fit": "contain",
        "focalX": 50,
        "focalY": 50,
        "opacity": 78
      },
      "size": 14
    },
    "body": {
      "background": "color",
      "radius": 8,
      "borderWidth": 1,
      "borderColor": "#ebcfd1",
      "borderStyle": "solid",
      "paddingX": 14,
      "paddingY": 11,
      "backgroundColor": "#fffcf9",
      "size": 15,
      "colorSource": "custom",
      "color": "#52393a"
    },
    "images": {
      "reading-desktop-portrait-reasoning-flower": {
        "name": "小头像阅读 · 思维入口粉花",
        "image": "@desktop-portrait/reasoning-flower.png"
      }
    }
  },
  "messageButtons": {
    "roles": {
      "common": {
        "appearance": {
          "fontSize": 13,
          "colorSource": "custom",
          "color": "#985761"
        }
      }
    },
    "buttons": {},
    "images": {}
  },
  "nativeStats": {
    "roles": {
      "common": {
        "floor": {
          "appearance": {
            "source": "custom",
            "size": 13,
            "colorSource": "custom",
            "color": "#52393a",
            "weight": "500"
          },
          "region": "footer",
          "before": "NO.",
          "after": "",
          "icon": {
            "style": "maiden",
            "size": 17
          }
        },
        "tokens": {
          "appearance": {
            "source": "custom",
            "size": 13,
            "colorSource": "custom",
            "color": "#52393a",
            "weight": "500"
          },
          "region": "footer",
          "icon": {
            "style": "maiden",
            "size": 17
          }
        },
        "time": {
          "appearance": {
            "source": "custom",
            "size": 13,
            "colorSource": "custom",
            "color": "#52393a",
            "weight": "500"
          },
          "region": "footer",
          "icon": {
            "style": "maiden",
            "size": 17
          }
        }
      }
    }
  },
  "cardAppearance": {
    "base": {
      "color": "#fdf9f5",
      "opacity": 100
    },
    "radius": 20,
    "border": {
      "range": "all",
      "source": "custom",
      "style": "solid",
      "edges": [
        "top",
        "right",
        "bottom",
        "left"
      ],
      "color": "#eab8c3",
      "width": 1
    },
    "shadow": false,
    "accent": "#854453"
  },
  "bodyText": {
    "fontSource": "library",
    "font": "source-han-serif-cn",
    "size": 18,
    "lineHeight": 1.5,
    "paragraphGap": 4,
    "inset": 0,
    "paddingLeft": 48,
    "paddingRight": 34,
    "indent": false
  },
  "bodyPanel": {
    "enabled": true,
    "artwork": {
      "slots": {
        "corner": "reading-desktop-portrait-body-leaves"
      },
      "images": {
        "reading-desktop-portrait-body-leaves": {
          "name": "小头像阅读 · 正文角叶",
          "image": "@desktop-portrait/body-leaves.png"
        }
      },
      "veil": 12
    },
    "color": "#fffcf9",
    "borderColor": "#ebcfd1",
    "radius": 11,
    "paddingY": 7
  },
  "topbarAppearance": {
    "iconSize": 22,
    "buttonSize": 36,
    "gap": 4,
    "padY": 4,
    "borderWidth": 1,
    "radius": 10,
    "background": "#fdf9f5",
    "borderColor": "#eab8c3",
    "border": "show",
    "shadow": "hide"
  },
  "avatarDecor": {
    "text": [
      {
        "id": "default-caption",
        "content": "拾一页春光",
        "scope": "both",
        "visible": true,
        "widthMode": "custom",
        "fontSource": "library",
        "font": "source-han-serif-cn",
        "width": 28,
        "scaleX": 1,
        "x": 69,
        "y": 59,
        "size": 11,
        "lineHeight": 1.25,
        "color": "#854453"
      }
    ],
    "art": [
      {
        "id": "reading-desktop-portrait-quill-line-long",
        "kind": "image",
        "name": "姓名羽笔和细线",
        "width": 27,
        "widthUnit": "px",
        "side": "left",
        "vertical": "top",
        "x": 29,
        "y": 68,
        "offsetUnit": "percent",
        "rotation": 0,
        "opacity": 100,
        "asset": "reading-desktop-portrait-quill-line-long",
        "cover": false,
        "imageSizing": {
          "mode": "manual",
          "fit": "cover",
          "height": 17,
          "heightUnit": "px",
          "lockRatio": false,
          "ratio": 4.4,
          "driver": "width",
          "focalX": 0,
          "focalY": 50
        },
        "scope": "both"
      },
      {
        "id": "reading-desktop-portrait-bookmark",
        "kind": "image",
        "name": "文案书签",
        "width": 38,
        "widthUnit": "percent",
        "side": "left",
        "vertical": "top",
        "x": 61,
        "y": 67,
        "offsetUnit": "percent",
        "rotation": 0,
        "opacity": 100,
        "asset": "reading-desktop-portrait-bookmark",
        "cover": false,
        "imageSizing": {
          "mode": "manual",
          "fit": "fill",
          "height": 20,
          "heightUnit": "px",
          "lockRatio": false,
          "ratio": 9.421686746987952,
          "driver": "width",
          "focalX": 50,
          "focalY": 50
        },
        "scope": "both"
      }
    ],
    "order": [
      "art:reading-desktop-portrait-quill-line-long",
      "art:reading-desktop-portrait-bookmark",
      "text:default-caption"
    ],
    "attached": {
      "layers": [
        {
          "id": "reading-desktop-portrait-avatar-rim",
          "kind": "image",
          "name": "头像白粉描边",
          "width": 48,
          "widthUnit": "px",
          "side": "left",
          "vertical": "top",
          "x": 0,
          "y": 0,
          "offsetUnit": "px",
          "rotation": 0,
          "opacity": 100,
          "asset": "reading-desktop-portrait-avatar-rim",
          "cover": false,
          "imageSizing": {
            "mode": "manual",
            "fit": "fill",
            "height": 48,
            "heightUnit": "px",
            "lockRatio": false,
            "ratio": 1,
            "driver": "width",
            "focalX": 50,
            "focalY": 50
          },
          "scope": "both"
        }
      ],
      "order": [
        "avatar",
        "reading-desktop-portrait-avatar-rim"
      ]
    }
  },
  "avatarDecorAssets": {
    "images": {
      "reading-desktop-portrait-quill-line-long": {
        "name": "小头像阅读 · 姓名羽笔长线",
        "image": "@desktop-portrait/quill-line-long.png"
      },
      "reading-desktop-portrait-bookmark": {
        "name": "小头像阅读 · 文案书签",
        "image": "@desktop-portrait/bookmark.png"
      },
      "reading-desktop-portrait-avatar-rim": {
        "name": "小头像阅读 · 头像白粉描边",
        "image": "@desktop-portrait/avatar-rim.png"
      }
    }
  }
};
export const reference = mobile=>structuredClone({...common,...(mobile?phone:desktop)});
