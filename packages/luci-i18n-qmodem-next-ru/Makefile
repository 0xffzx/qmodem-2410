include $(TOPDIR)/rules.mk

PKG_NAME:=luci-i18n-qmodem-next-ru
PKG_VERSION:=3.4.0
PKG_RELEASE:=3
PKG_LICENSE:=GPL-2.0

include $(INCLUDE_DIR)/package.mk

define Package/luci-i18n-qmodem-next-ru
  SECTION:=luci
  CATEGORY:=LuCI
  SUBMENU:=9. Translations
  TITLE:=Russian translation for luci-app-qmodem-next
  DEPENDS:=+luci-app-qmodem-next
  PKGARCH:=all
endef

define Build/Compile
	mkdir -p $(PKG_BUILD_DIR)
	gcc -O2 -I$(TOPDIR)/feeds/luci/modules/luci-base/src \
	  $(TOPDIR)/feeds/luci/modules/luci-base/src/po2lmo.c \
	  $(TOPDIR)/feeds/luci/modules/luci-base/src/template_lmo.c \
	  -o $(PKG_BUILD_DIR)/po2lmo
	$(PKG_BUILD_DIR)/po2lmo $(CURDIR)/po/ru/qmodem-next.po $(PKG_BUILD_DIR)/qmodem.ru.lmo
endef

define Package/luci-i18n-qmodem-next-ru/install
	$(INSTALL_DIR) $(1)/usr/lib/lua/luci/i18n
	$(INSTALL_DATA) $(PKG_BUILD_DIR)/qmodem.ru.lmo $(1)/usr/lib/lua/luci/i18n/qmodem.ru.lmo
	$(INSTALL_DATA) $(PKG_BUILD_DIR)/qmodem.ru.lmo $(1)/usr/lib/lua/luci/i18n/qmodem-next.ru.lmo
	$(INSTALL_DATA) $(PKG_BUILD_DIR)/qmodem.ru.lmo $(1)/usr/lib/lua/luci/i18n/modem.ru.lmo
endef

$(eval $(call BuildPackage,luci-i18n-qmodem-next-ru))
