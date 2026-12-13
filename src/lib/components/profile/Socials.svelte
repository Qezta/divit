<script lang="ts">
  import { faLink, faEnvelope } from '@fortawesome/free-solid-svg-icons';
  import {
    faGithub,
    faTwitter,
    faLinkedin,
    faMastodon,
    faBluesky
  } from '@fortawesome/free-brands-svg-icons';
  import SectionHeader from '@qezta/ui/components/atoms/SectionHeader.svelte';
  import Social from '@qezta/ui/components/atoms/Social.svelte';
  import HuggingFaceIcon from '@qezta/ui/components/atoms/icons/HuggingFaceIcon.svelte';
  import KaggleIcon from '@qezta/ui/components/atoms/icons/KaggleIcon.svelte';
</script>

<section>
  <SectionHeader text="Socials" icon={faLink} />
  <ul>
    <Social faIcon={faGithub} link="https://github.com/DivitMittal" anchor="github" />
    <Social faIcon={faLinkedin} link="https://www.linkedin.com/in/divit-mittal" anchor="linkedin" />
    <Social faIcon={faTwitter} link="https://x.com/Divit_Mittal" anchor="twitter" />
    <Social faIcon={faMastodon} link="https://mastodon.social/@divit" anchor="mastodon" me />
    <Social faIcon={faBluesky} link="https://bsky.app/profile/divitm.bsky.social" anchor="bluesky" me />
    <Social link="https://huggingface.co/divitmittal" anchor="huggingface" badge="Models & Demos">
      <HuggingFaceIcon slot="icon" size="1.5rem" />
    </Social>
    <Social link="https://www.kaggle.com/divitmittal" anchor="kaggle" badge="Notebooks & Datasets">
      <KaggleIcon slot="icon" size="1.5rem" />
    </Social>
    <Social
      faIcon={faEnvelope}
      link="mailto:divit@qezta.com"
      anchor="mail"
      overrideText="divit@qezta.com"
      badge="work"
    />
    <Social
      faIcon={faEnvelope}
      link="mailto:64.69.76.69.74.m@gmail.com"
      anchor="mail"
      overrideText="64.69.76.69.74.m@gmail.com"
      badge="dev"
    />
  </ul>
</section>

<style lang="scss">
  section {
    min-width: 0; // Prevent flex overflow
  }

  ul {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    margin-top: 0.5rem;
  }

  // Mobile optimization
  @media (max-width: 505px) {
    ul {
      gap: 0.5rem;
    }
  }
</style>
