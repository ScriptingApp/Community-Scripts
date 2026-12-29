import { Button, Divider, HStack, Image, Menu, Text, useRef, useState } from "scripting";
import { useAuth } from "../../../hooks";
import { countryCodeToFlag, storeIdToCode } from "../../../utils/countries";
import { tr } from "../../../localization"
import { displayError, showAlert } from "../../../localization/feedback"

const flagFor = (storeFront: string) => countryCodeToFlag(storeIdToCode(storeFront) ?? "") || "🌐";

export default function QuickSwitchAccountMenu({ placement }: { placement?: "searchHeader" }) {
  const { authState, accounts, switchAuthSession } = useAuth();
  const switching = useRef(false);
  const [isSwitching, setIsSwitching] = useState(false);
  const inSearchHeader = placement === "searchHeader";
  const accountName = authState.username || authState.account;

  const headerLabel = inSearchHeader ? (
    <HStack spacing={6} frame={{ minWidth: 44, minHeight: 44 }} contentShape="rect">
      <Image systemName="person.crop.circle" font="title3" foregroundStyle="secondaryLabel" accessibilityHidden />
      <Text font="subheadline" fontWeight="medium" foregroundStyle="label" lineLimit={1} truncationMode="middle">
        {authState.isLoggedIn ? accountName : tr("未登录")}
      </Text>
      {authState.isLoggedIn ? <Image systemName="chevron.down" font="caption2"
        foregroundStyle="secondaryLabel" accessibilityHidden /> : null}
    </HStack>
  ) : undefined;

  if (!authState.isLoggedIn) {
    return (
      headerLabel ?? <Image systemName="person.badge.minus" foregroundStyle="secondaryLabel" />
    );
  }

  const handleSwitchAccount = async (account: string) => {
    if (switching.current) return;
    switching.current = true;
    setIsSwitching(true);
    try {
      await switchAuthSession(account);
    } catch (error) {
      void showAlert({
        title: tr("快速切换失败"),
        message: displayError(error),
        buttonLabel: tr("知道了"),
      });
    } finally {
      switching.current = false;
      setIsSwitching(false);
    }
  };

  return (
    <Menu
      disabled={!accounts.length || isSwitching}
      buttonStyle={inSearchHeader ? "plain" : undefined}
      menuIndicator={inSearchHeader ? "hidden" : undefined}
      accessibilityLabel={inSearchHeader ? tr("切换账号") : undefined}
      accessibilityValue={inSearchHeader ? authState.account : undefined}
      label={headerLabel ?? (
        <HStack spacing={4}>
          <Text font="caption" fontWeight="semibold" lineLimit={1}>
            {accountName || tr("账号")}
          </Text>
          <Text font="body" lineLimit={1}>
            {flagFor(authState.storeFront)}
          </Text>
        </HStack>
      )}
    >
      {accounts.flatMap((account, index) => {
        return [
          <Button
            key={account.account}
            title={`${flagFor(account.storeFront)}${account.account}`}
            systemImage={
              account.account === authState.account ? "checkmark" : undefined
            }
            action={() => handleSwitchAccount(account.account)}
          />,
          index < accounts.length - 1 ? (
            <Divider key={`${account.account}-divider`} />
          ) : null,
        ];
      })}
    </Menu>
  );
}
