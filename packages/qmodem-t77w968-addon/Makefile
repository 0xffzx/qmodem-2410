include $(TOPDIR)/rules.mk

PKG_NAME:=qmodem-t77w968-addon
PKG_VERSION:=2.2
PKG_RELEASE:=1
PKG_LICENSE:=GPL-2.0

include $(INCLUDE_DIR)/package.mk

define Package/qmodem-t77w968-addon
  SECTION:=net
  CATEGORY:=Network
  SUBMENU:=WWAN
  TITLE:=Dynamic Status Cellular view for QModem
  DEPENDS:=+qmodem +luci-app-qmodem-next
  PKGARCH:=all
endef

define Build/Compile
endef

define Package/qmodem-t77w968-addon/install
	$(INSTALL_DIR) $(1)/usr/share/luci/menu.d
	$(INSTALL_DATA) ./files/usr/share/luci/menu.d/luci-app-qmodem-status.json $(1)/usr/share/luci/menu.d/
	$(INSTALL_DIR) $(1)/www/luci-static/resources/view/status
	$(INSTALL_DATA) ./files/www/luci-static/resources/view/status/cellular.js $(1)/www/luci-static/resources/view/status/
endef

$(eval $(call BuildPackage,qmodem-t77w968-addon))
