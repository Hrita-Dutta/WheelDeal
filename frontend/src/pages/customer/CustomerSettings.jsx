import React from "react";
import PasswordSettingsForm from "../../components/common/PasswordSettingsForm";

const CustomerSettings = () => {
  return (
    <PasswordSettingsForm
      title="Customer Settings"
      description="Change your account password"
      endpoint="/customer/change-password"
    />
  );
};

export default CustomerSettings;
