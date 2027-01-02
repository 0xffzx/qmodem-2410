include $(TOPDIR)/rules.mk

PKG_NAME:=luci-i18n-qmodem-next-ru
PKG_VERSION:=3.4.0
PKG_RELEASE:=1
PKG_LICENSE:=GPL-2.0

include $(INCLUDE_DIR)/package.mk

define Package/luci-i18n-qmodem-next-ru
  SECTION:=net
  CATEGORY:=Network
  SUBMENU:=WWAN
  TITLE:=Russian translation for luci-app-qmodem-next
  DEPENDS:=+luci-app-qmodem-next
  PKGARCH:=all
endef

define Build/Compile
endef

define Package/luci-i18n-qmodem-next-ru/install
	$(INSTALL_DIR) $(1)/usr/share/luci/i18n
	$(INSTALL_DATA) ./files/usr/share/luci/i18n/qmodem-next.ru.json $(1)/usr/share/luci/i18n/
endef

$(eval $(call BuildPackage,luci-i18n-qmodem-next-ru))
