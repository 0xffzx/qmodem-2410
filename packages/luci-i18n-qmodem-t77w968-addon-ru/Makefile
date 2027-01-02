include $(TOPDIR)/rules.mk

PKG_NAME:=luci-i18n-qmodem-t77w968-addon-ru
PKG_VERSION:=2.2
PKG_RELEASE:=1
PKG_LICENSE:=GPL-2.0

include $(INCLUDE_DIR)/package.mk

define Package/luci-i18n-qmodem-t77w968-addon-ru
  SECTION:=luci
  CATEGORY:=LuCI
  SUBMENU:=9. Translations
  TITLE:=Russian translation for qmodem-t77w968-addon
  DEPENDS:=+qmodem-t77w968-addon
  PKGARCH:=all
endef

define Build/Compile
	mkdir -p $(PKG_BUILD_DIR)
	gcc -O2 -I$(TOPDIR)/feeds/luci/modules/luci-base/src \
	  $(TOPDIR)/feeds/luci/modules/luci-base/src/po2lmo.c \
	  $(TOPDIR)/feeds/luci/modules/luci-base/src/template_lmo.c \
	  -o $(PKG_BUILD_DIR)/po2lmo
	$(PKG_BUILD_DIR)/po2lmo $(CURDIR)/po/ru/qmodem-t77w968-addon.po $(PKG_BUILD_DIR)/cellular.ru.lmo
endef

define Package/luci-i18n-qmodem-t77w968-addon-ru/install
	$(INSTALL_DIR) $(1)/usr/lib/lua/luci/i18n
	$(INSTALL_DATA) $(PKG_BUILD_DIR)/cellular.ru.lmo $(1)/usr/lib/lua/luci/i18n/cellular.ru.lmo
	$(INSTALL_DATA) $(PKG_BUILD_DIR)/cellular.ru.lmo $(1)/usr/lib/lua/luci/i18n/qmodem-t77w968-addon.ru.lmo
endef

$(eval $(call BuildPackage,luci-i18n-qmodem-t77w968-addon-ru))
