include $(TOPDIR)/rules.mk

PKG_NAME:=luci-i18n-qmodem-t77w968-addon-ru
PKG_VERSION:=2.0
PKG_RELEASE:=1
PKG_LICENSE:=GPL-2.0

include $(INCLUDE_DIR)/package.mk

define Package/luci-i18n-qmodem-t77w968-addon-ru
  SECTION:=luci
  CATEGORY:=LuCI
  SUBMENU:=3. Applications
  TITLE:=Russian translation for qmodem-t77w968-addon
  DEPENDS:=+qmodem-t77w968-addon
  PKGARCH:=all
endef

define Build/Compile
endef

define Package/luci-i18n-qmodem-t77w968-addon-ru/install
	$(INSTALL_DIR) $(1)/usr/share/luci/i18n
	$(INSTALL_DATA) ./files/usr/share/luci/i18n/qmodem-t77w968-addon.ru.json $(1)/usr/share/luci/i18n/
endef

$(eval $(call BuildPackage,luci-i18n-qmodem-t77w968-addon-ru))
