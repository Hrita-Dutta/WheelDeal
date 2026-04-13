import React from "react";
import PasswordSettingsForm from "../../components/common/PasswordSettingsForm";

const OwnerSettings = () => {
  return (
    <PasswordSettingsForm
      title="Owner Settings"
      description="Change your account password"
      endpoint="/owner/change-password"
    />
  );
};

export default OwnerSettings;
